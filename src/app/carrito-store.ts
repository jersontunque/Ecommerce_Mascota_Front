import { Injectable, computed, signal } from '@angular/core';
import { Producto } from './productos';

export interface LineaCarrito {
  producto_id: number;
  nombre: string;
  precio: number;
  imagen_url: string | null;
  stock: number;
  cantidad: number;
}

const CLAVE = 'carrito';
const MAXIMO = 20;

@Injectable({ providedIn: 'root' })
export class CarritoStore {
  lineas = signal<LineaCarrito[]>(this.leer());

  cantidad = computed(() => this.lineas().reduce((s, l) => s + l.cantidad, 0));
  total = computed(() => this.lineas().reduce((s, l) => s + l.precio * l.cantidad, 0));

  agregar(p: Producto): void {
    if (p.stock <= 0) return;
    const precio = Number(p.precio_oferta ?? p.precio);

    this.actualizar((ls) => {
      const existe = ls.find((l) => l.producto_id === p.id);
      if (existe) {
        return ls.map((l) =>
          l.producto_id === p.id
            ? { ...l, stock: p.stock, cantidad: Math.min(l.cantidad + 1, p.stock, MAXIMO) }
            : l,
        );
      }
      return [
        ...ls,
        { producto_id: p.id, nombre: p.nombre, precio, imagen_url: p.imagen_url, stock: p.stock, cantidad: 1 },
      ];
    });
  }

  cambiarCantidad(id: number, cantidad: number): void {
    this.actualizar((ls) =>
      ls.map((l) =>
        l.producto_id === id
          ? { ...l, cantidad: Math.max(1, Math.min(Math.floor(cantidad) || 1, l.stock, MAXIMO)) }
          : l,
      ),
    );
  }

  quitar(id: number): void {
    this.actualizar((ls) => ls.filter((l) => l.producto_id !== id));
  }

  vaciar(): void {
    this.actualizar(() => []);
  }

  private actualizar(fn: (ls: LineaCarrito[]) => LineaCarrito[]): void {
    this.lineas.update(fn);
    try {
      localStorage.setItem(CLAVE, JSON.stringify(this.lineas()));
    } catch {
      /* sin almacenamiento: el carrito vive solo en memoria */
    }
  }

  private leer(): LineaCarrito[] {
    try {
      const raw = localStorage.getItem(CLAVE);
      return raw ? (JSON.parse(raw) as LineaCarrito[]) : [];
    } catch {
      return [];
    }
  }
}