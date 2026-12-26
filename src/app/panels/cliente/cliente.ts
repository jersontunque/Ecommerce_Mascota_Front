import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../auth';
import { Categoria, Producto, Productos } from '../../productos';
import { Servicio, Servicios } from '../../servicios';
import { CarritoStore } from '../../carrito-store';


@Component({
  selector: 'app-cliente',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './cliente.html',
  styleUrl: './cliente.css',
})
export class Cliente implements OnInit {
  private auth = inject(Auth);
  private productosService = inject(Productos);
  private serviciosService = inject(Servicios);
  private router = inject(Router);
  carrito = inject(CarritoStore);
  user = this.auth.user;

  masVendidos = signal<Producto[]>([]);
  servicios = signal<Servicio[]>([]);
  categorias = signal<Categoria[]>([]);
  productos = signal<Producto[]>([]);

  categoriaActiva = signal<string | null>(null);
  pagina = signal(1);
  ultimaPagina = signal(1);
  cargando = signal(true);
  error = signal('');

  buscar = '';

  ngOnInit(): void {
    this.productosService.masVendidos().subscribe({
      next: (lista) => this.masVendidos.set(lista),
    });
    // Solo los servicios destacados, para mostrarlos arriba
    this.serviciosService.listar(true).subscribe({
      next: (lista) => this.servicios.set(lista),
    });
    this.productosService.categorias().subscribe({
      next: (lista) => this.categorias.set(lista),
    });
    this.cargarProductos();
  }

  cargarProductos(): void {
    this.cargando.set(true);
    this.error.set('');

    this.productosService
      .listar({
        categoria: this.categoriaActiva() ?? undefined,
        buscar: this.buscar.trim() || undefined,
        page: this.pagina(),
      })
      .subscribe({
        next: (res) => {
          this.productos.set(res.data);
          this.ultimaPagina.set(res.last_page);
          this.cargando.set(false);
        },
        error: () => {
          this.error.set('No se pudieron cargar los productos.');
          this.cargando.set(false);
        },
      });
  }

  seleccionarCategoria(slug: string | null): void {
    this.categoriaActiva.set(slug);
    this.pagina.set(1);
    this.cargarProductos();
  }

  buscarProductos(): void {
    this.pagina.set(1);
    this.cargarProductos();
  }

  cambiarPagina(nueva: number): void {
    if (nueva < 1 || nueva > this.ultimaPagina()) return;
    this.pagina.set(nueva);
    this.cargarProductos();
  }

  cerrarSesion(): void {
    this.auth.logout().subscribe({
      next: () => this.router.navigate(['/login']),
    });
  }
  agregar(p: Producto): void {
  this.carrito.agregar(p);
}
}