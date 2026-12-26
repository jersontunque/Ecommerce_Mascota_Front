import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Cita, Espacio, Servicio, Servicios } from '../../../servicios';

@Component({
  selector: 'app-citas',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './citas.html',
  styleUrl: './citas.css',
})
export class Citas implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(Servicios);
  private route = inject(ActivatedRoute);

  // Fecha de hoy en Lima, con formato AAAA-MM-DD (para el mínimo del calendario)
  hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' });

  servicios = signal<Servicio[]>([]);
  servicioId = signal<number | null>(null);
  fechaElegida = signal('');
  servicioElegido = computed(
    () => this.servicios().find((s) => s.id === this.servicioId()) ?? null,
  );

  espacios = signal<Espacio[]>([]);
  horaElegida = signal<string | null>(null);
  cargandoEspacios = signal(false);
  espaciosCargados = signal(false);

  citas = signal<Cita[]>([]);
  guardando = signal(false);
  exito = signal('');
  error = signal('');

  form = this.fb.group({
    servicio_id: [null as number | null, Validators.required],
    fecha: ['', Validators.required],
    nombre_mascota: ['', [Validators.required, Validators.maxLength(80)]],
    notas: [''],
  });

  ngOnInit(): void {
    // Cada vez que cambia el servicio o la fecha, se buscan los horarios libres
    this.form.controls.servicio_id.valueChanges.subscribe((id) => {
      this.servicioId.set(id);
      this.cargarEspacios();
    });
    this.form.controls.fecha.valueChanges.subscribe((fecha) => {
      this.fechaElegida.set(fecha ?? '');
      this.cargarEspacios();
    });

    this.api.listar().subscribe({
      next: (lista) => {
        this.servicios.set(lista);

        // Si venimos desde el dashboard con un servicio elegido, se deja seleccionado
        const preseleccionado = Number(this.route.snapshot.queryParamMap.get('servicio'));
        if (preseleccionado && lista.some((s) => s.id === preseleccionado)) {
          this.form.patchValue({ servicio_id: preseleccionado });
        }
      },
    });

    this.cargarCitas();
  }

  cargarCitas(): void {
    this.api.misCitas().subscribe({
      next: (lista) => this.citas.set(lista),
      error: () => this.error.set('No se pudieron cargar tus citas.'),
    });
  }

  cargarEspacios(): void {
    const { servicio_id, fecha } = this.form.getRawValue();

    this.horaElegida.set(null);
    this.espacios.set([]);
    this.espaciosCargados.set(false);

    if (!servicio_id || !fecha) return;

    this.cargandoEspacios.set(true);
    this.api.disponibilidad(servicio_id, fecha).subscribe({
      next: (lista) => {
        this.espacios.set(lista);
        this.cargandoEspacios.set(false);
        this.espaciosCargados.set(true);
      },
      error: (err) => {
        this.cargandoEspacios.set(false);
        this.error.set(this.mensajeError(err));
      },
    });
  }

  reservar(): void {
    this.exito.set('');
    this.error.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.horaElegida()) {
      this.error.set('Elige una hora para tu cita.');
      return;
    }

    const v = this.form.getRawValue();
    this.guardando.set(true);

    this.api
      .crearCita({
        servicio_id: v.servicio_id!,
        nombre_mascota: v.nombre_mascota!.trim(),
        fecha: v.fecha!,
        hora_inicio: this.horaElegida()!,
        notas: v.notas?.trim() || null,
      })
      .subscribe({
        next: () => {
          this.guardando.set(false);
          this.exito.set('¡Cita reservada! La verás abajo en "Mis citas".');
          this.form.controls.nombre_mascota.reset('');
          this.form.controls.notas.reset('');
          this.cargarCitas();
          this.cargarEspacios(); // el horario recién reservado ya no debe aparecer
        },
        error: (err) => {
          this.guardando.set(false);
          this.error.set(this.mensajeError(err));
          this.cargarEspacios(); // por si alguien tomó ese horario antes
        },
      });
  }

  cancelar(cita: Cita): void {
    if (!confirm('¿Seguro que quieres cancelar esta cita?')) return;

    this.exito.set('');
    this.error.set('');

    this.api.cancelarCita(cita.id).subscribe({
      next: () => {
        this.exito.set('La cita fue cancelada.');
        this.cargarCitas();
        this.cargarEspacios();
      },
      error: (err) => this.error.set(this.mensajeError(err)),
    });
  }

  puedeCancelar(cita: Cita): boolean {
    return cita.estado === 'pendiente' || cita.estado === 'confirmada';
  }

  private mensajeError(err: any): string {
    if (err.status === 422 && err.error?.errors) {
      // Laravel devuelve { errors: { campo: ['mensaje'] } }, se muestra el primero
      const primero = Object.values(err.error.errors)[0] as string[];
      return primero[0];
    }
    if (err.status === 401) return 'Tu sesión expiró. Inicia sesión de nuevo.';
    return 'Ocurrió un error. Inténtalo de nuevo.';
  }
}