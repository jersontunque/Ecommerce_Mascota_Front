import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Pedido, PedidosApi } from '../../../pedidos-api';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './pedidos.html',
  styleUrl: './pedidos.css',
})
export class PedidosPagina implements OnInit {
  private api = inject(PedidosApi);

  pasos = ['pendiente', 'pagado', 'enviado', 'entregado'];

  pedidos = signal<Pedido[]>([]);
  cargando = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.api.misPedidos().subscribe({
      next: (p) => {
        this.pedidos.set(p);
        this.cargando.set(false);
      },
      error: () => {
        this.cargando.set(false);
        this.error.set('No se pudieron cargar tus pedidos.');
      },
    });
  }

  // Posición del estado en la barra de progreso (-1 si está cancelado)
  indice(estado: string): number {
    return this.pasos.indexOf(estado);
  }

  unidades(p: Pedido): number {
    return p.items.reduce((s, i) => s + i.cantidad, 0);
  }
}