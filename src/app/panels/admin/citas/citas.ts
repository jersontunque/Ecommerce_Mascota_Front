import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApi, CitaAdmin } from '../../../admin-api';
import { AdminCrud } from '../../../admin-crud';
import { EstadoCita } from '../../../servicios';

@Component({
  selector: 'app-admin-citas',
  standalone: true,
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './citas.html',
  styleUrl: '../admin-shared.css',
})
export class AdminCitasPagina implements OnInit {
  private api = inject(AdminApi);
  private crud = inject(AdminCrud);

  estados: EstadoCita[] = ['pendiente', 'confirmada', 'completada', 'cancelada'];

  citas = signal<CitaAdmin[]>([]);
  total = signal(0);
  pagina = signal(1);
  ultimaPagina = signal(1);
  cargando = signal(true);
  error = signal('');

  filtroEstado = '';
  filtroFecha = '';

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.error.set('');

    this.api
      .listarCitas({
        estado: this.filtroEstado || undefined,
        fecha: this.filtroFecha || undefined,
        page: this.pagina(),
      })
      .subscribe({
        next: (res) => {
          this.citas.set(res.data);
          this.total.set(res.total);
          this.ultimaPagina.set(res.last_page);
          this.cargando.set(false);
        },
        error: () => {
          this.cargando.set(false);
          this.error.set('No se pudieron cargar las citas.');
        },
      });
  }

  filtrar(): void {
    this.pagina.set(1);
    this.cargar();
  }

  limpiarFiltros(): void {
    this.filtroEstado = '';
    this.filtroFecha = '';
    this.filtrar();
  }

  cambiarPagina(nueva: number): void {
    if (nueva < 1 || nueva > this.ultimaPagina()) return;
    this.pagina.set(nueva);
    this.cargar();
  }

  cambiarEstado(c: CitaAdmin, estado: EstadoCita): void {
    this.crud.cambiarEstadoCita(c.id, estado).subscribe({
      next: () =>
        this.citas.update((lista) => lista.map((x) => (x.id === c.id ? { ...x, estado } : x))),
      error: () => alert('No se pudo cambiar el estado.'),
    });
  }
}