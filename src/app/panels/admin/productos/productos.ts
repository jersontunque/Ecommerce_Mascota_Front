import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminProductos, ProductoAdmin } from '../../../admin-productos';
import { AdminCrud } from '../../../admin-crud';
import { Categoria, Productos } from '../../../productos';

@Component({
  selector: 'app-admin-productos',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, ReactiveFormsModule],
  templateUrl: './productos.html',
  styleUrl: '../admin-shared.css',
})
export class AdminProductosPagina implements OnInit {
  private api = inject(AdminProductos);
  private tienda = inject(Productos);
  private crud = inject(AdminCrud);
  private fb = inject(FormBuilder);

  productos = signal<ProductoAdmin[]>([]);
  categorias = signal<Categoria[]>([]);
  total = signal(0);
  pagina = signal(1);
  ultimaPagina = signal(1);
  cargando = signal(true);
  error = signal('');

  buscar = '';

  mostrarForm = signal(false);
  editandoId = signal<number | null>(null);
  guardando = signal(false);
  errorForm = signal('');
  private archivo: File | null = null;

  form = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    descripcion: [''],
    marca: [''],
    categoria_id: ['', Validators.required],
    precio: [0, [Validators.required, Validators.min(0)]],
    precio_oferta: [''],
    stock: [0, [Validators.required, Validators.min(0)]],
    destacado: [false],
    activo: [true],
  });

  ngOnInit(): void {
    this.tienda.categorias().subscribe((c) => this.categorias.set(c));
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');
    this.api.listar(this.buscar || undefined, this.pagina()).subscribe({
      next: (res) => {
        this.productos.set(res.data);
        this.total.set(res.total);
        this.ultimaPagina.set(res.last_page);
        this.cargando.set(false);
      },
      error: () => {
        this.cargando.set(false);
        this.error.set('No se pudieron cargar los productos.');
      },
    });
  }

  buscarAhora(): void {
    this.pagina.set(1);
    this.cargar();
  }

  cambiarPagina(n: number): void {
    if (n < 1 || n > this.ultimaPagina()) return;
    this.pagina.set(n);
    this.cargar();
  }

  nuevo(): void {
    this.editandoId.set(null);
    this.archivo = null;
    this.errorForm.set('');
    this.form.reset({
      nombre: '', descripcion: '', marca: '', categoria_id: '',
      precio: 0, precio_oferta: '', stock: 0, destacado: false, activo: true,
    });
    this.mostrarForm.set(true);
  }

  editar(p: ProductoAdmin): void {
    this.editandoId.set(p.id);
    this.archivo = null;
    this.errorForm.set('');
    this.form.reset({
      nombre: p.nombre,
      descripcion: p.descripcion ?? '',
      marca: p.marca ?? '',
      categoria_id: p.categoria ? String(p.categoria.id) : '',
      precio: Number(p.precio),
      precio_oferta: p.precio_oferta ?? '',
      stock: p.stock,
      destacado: !!p.destacado,
      activo: !!p.activo,
    });
    this.mostrarForm.set(true);
  }

  cancelar(): void {
    this.mostrarForm.set(false);
  }

  elegirImagen(ev: Event): void {
    const input = ev.target as HTMLInputElement;
    this.archivo = input.files?.[0] ?? null;
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    this.errorForm.set('');

    const v = this.form.getRawValue();
    const fd = new FormData();
    fd.append('nombre', v.nombre);
    fd.append('descripcion', v.descripcion);
    fd.append('marca', v.marca);
    fd.append('categoria_id', v.categoria_id);
    fd.append('precio', String(v.precio));
    fd.append('precio_oferta', v.precio_oferta);
    fd.append('stock', String(v.stock));
    fd.append('destacado', v.destacado ? '1' : '0');
    fd.append('activo', v.activo ? '1' : '0');
    if (this.archivo) fd.append('imagen', this.archivo);

    const id = this.editandoId();
    const peticion = id ? this.crud.actualizarProducto(id, fd) : this.crud.crearProducto(fd);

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

  eliminar(p: ProductoAdmin): void {
    if (!confirm(`¿Eliminar "${p.nombre}"?`)) return;
    this.crud.eliminarProducto(p.id).subscribe({
      next: () => this.cargar(),
      error: () => alert('No se pudo eliminar.'),
    });
  }
}