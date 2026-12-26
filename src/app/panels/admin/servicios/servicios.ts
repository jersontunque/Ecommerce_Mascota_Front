import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApi, ServicioAdmin } from '../../../admin-api';
import { AdminCrud } from '../../../admin-crud';

@Component({
  selector: 'app-admin-servicios',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule],
  templateUrl: './servicios.html',
  styleUrl: '../admin-shared.css',
})
export class AdminServiciosPagina implements OnInit {
  private api = inject(AdminApi);
  private crud = inject(AdminCrud);
  private fb = inject(FormBuilder);

  servicios = signal<ServicioAdmin[]>([]);
  cargando = signal(true);
  error = signal('');
  mostrarForm = signal(false);
  editandoId = signal<number | null>(null);
  guardando = signal(false);
  errorForm = signal('');

  form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(120)]],
    descripcion: [''],
    duracion_minutos: [30, [Validators.required, Validators.min(5)]],
    precio: [0, [Validators.required, Validators.min(0)]],
    destacado: [false],
    activo: [true],
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.api.listarServicios().subscribe({
      next: (res) => {
        this.servicios.set(res);
        this.cargando.set(false);
      },
      error: () => {
        this.cargando.set(false);
        this.error.set('No se pudieron cargar los servicios.');
      },
    });
  }

  nuevo(): void {
    this.editandoId.set(null);
    this.errorForm.set('');
    this.form.reset({ nombre: '', descripcion: '', duracion_minutos: 30, precio: 0, destacado: false, activo: true });
    this.mostrarForm.set(true);
  }

  editar(s: ServicioAdmin): void {
    this.editandoId.set(s.id);
    this.errorForm.set('');
    this.form.reset({
      nombre: s.nombre,
      descripcion: s.descripcion ?? '',
      duracion_minutos: s.duracion_minutos,
      precio: Number(s.precio),
      destacado: !!s.destacado,
      activo: !!s.activo,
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

    const datos = this.form.getRawValue();
    const id = this.editandoId();
    const peticion = id ? this.crud.actualizarServicio(id, datos) : this.crud.crearServicio(datos);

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

  eliminar(s: ServicioAdmin): void {
    if (!confirm(`¿Eliminar "${s.nombre}"?`)) return;
    this.crud.eliminarServicio(s.id).subscribe({
      next: () => this.cargar(),
      error: () => alert('No se pudo eliminar.'),
    });
  }
}