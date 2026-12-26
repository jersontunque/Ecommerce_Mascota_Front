import { Component, OnInit, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CarritoStore } from '../../../carrito-store';
import { MetodoPago, Pedido, PedidosApi } from '../../../pedidos-api';

@Component({
  selector: 'app-carrito',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './carrito.html',
  styleUrl: './carrito.css',
})
export class CarritoPagina implements OnInit {
  carrito = inject(CarritoStore);
  private api = inject(PedidosApi);
  private fb = inject(FormBuilder);

  metodos = signal<MetodoPago[]>([]);
  enviando = signal(false);
  error = signal('');
  pedidoCreado = signal<Pedido | null>(null);

  form = this.fb.nonNullable.group({
    metodo_pago_id: ['', Validators.required],
    direccion: ['', [Validators.required, Validators.maxLength(255)]],
    telefono: ['', [Validators.required, Validators.pattern(/^[0-9+\s-]{7,20}$/)]],
    notas: [''],
  });

  ngOnInit(): void {
    this.api.metodosPago().subscribe((m) => this.metodos.set(m));
  }

  instrucciones(): string | null {
    const id = this.form.controls.metodo_pago_id.value;
    return this.metodos().find((m) => String(m.id) === id)?.instrucciones ?? null;
  }

  cambiarCantidad(id: number, ev: Event): void {
    this.carrito.cambiarCantidad(id, Number((ev.target as HTMLInputElement).value));
  }

  confirmar(): void {
    if (this.form.invalid || this.carrito.lineas().length === 0) {
      this.form.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.error.set('');

    const v = this.form.getRawValue();
    this.api
      .crear({
        metodo_pago_id: Number(v.metodo_pago_id),
        direccion: v.direccion,
        telefono: v.telefono,
        notas: v.notas || null,
        items: this.carrito.lineas().map((l) => ({ producto_id: l.producto_id, cantidad: l.cantidad })),
      })
      .subscribe({
        next: (pedido) => {
          this.carrito.vaciar();
          this.pedidoCreado.set(pedido);
          this.enviando.set(false);
        },
        error: (e) => {
          this.enviando.set(false);
          const errores = e.error?.errors;
          this.error.set(
            errores
              ? (Object.values(errores) as string[][]).flat().join(' ')
              : (e.error?.message ?? 'No se pudo crear el pedido.'),
          );
        },
      });
  }
}