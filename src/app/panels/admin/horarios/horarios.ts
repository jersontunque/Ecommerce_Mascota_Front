import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApi, Horario } from '../../../admin-api';
import { AdminCrud } from '../../../admin-crud';

@Component({
  selector: 'app-admin-horarios',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './horarios.html',
  styleUrl: '../admin-shared.css',
})
export class AdminHorariosPagina implements OnInit {
  private api = inject(AdminApi);
  private crud = inject(AdminCrud);
  private fb = inject(FormBuilder);

  dias = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  horarios = signal<Horario[]>([]);
  cargando = signal(true);
  error = signal('');
  mostrarForm = signal(false);
  editandoId = signal<number | null>(null);
  guardando = signal(false);
  errorForm = signal('');

  form = this.fb.nonNullable.group({
    dia_semana: [1, Validators.required],
    hora_inicio: ['09:00', Validators.required],
    hora_fin: ['13:00', Validators.required],
    capacidad: [1, [Validators.required, Validators.min(1)]],
    activo: [true],
  });

  nombreDia(n: number): string {
    return this.dias[n] ?? '';
  }

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.api.listarHorarios().subscribe({
      next: (res) => {
        this.horarios.set(res);
        this.cargando.set(false);
      },
      error: () => {
        this.cargando.set(false);
        this.error.set('No se pudieron cargar los horarios.');
      },
    });
  }

  nuevo(): void {
    this.editandoId.set(null);
    this.errorForm.set('');
    this.form.reset({ dia_semana: 1, hora_inicio: '09:00', hora_fin: '13:00', capacidad: 1, activo: true });
    this.mostrarForm.set(true);
  }

  editar(h: Horario): void {
    this.editandoId.set(h.id);
    this.errorForm.set('');
    this.form.reset({
      dia_semana: Number(h.dia_semana),
      hora_inicio: h.hora_inicio.slice(0, 5),
      hora_fin: h.hora_fin.slice(0, 5),
      capacidad: h.capacidad,
      activo: !!h.activo,
    });
    this.mostrarForm.set(true);
  }

  cancelar(): void {
    this.mostrarForm.set(false);
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    this.errorForm.set('');

    const datos = { ...this.form.getRawValue(), dia_semana: Number(this.form.getRawValue().dia_semana) };
    const id = this.editandoId();
    const peticion = id ? this.crud.actualizarHorario(id, datos) : this.crud.crearHorario(datos);

    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.mostrarForm.set(false);
        this.cargar();
      },
      error: (e) => {
        this.guardando.set(false);
        this.errorForm.set(e.error?.message ?? 'No se pudo guardar.');
      },
    });
  }

  eliminar(h: Horario): void {
    if (!confirm(`¿Eliminar el bloque del ${this.nombreDia(h.dia_semana)}?`)) return;
    this.crud.eliminarHorario(h.id).subscribe({
      next: () => this.cargar(),
      error: () => alert('No se pudo eliminar.'),
    });
  }
}