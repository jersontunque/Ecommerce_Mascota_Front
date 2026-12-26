import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface MetodoPago {
  id: number;
  nombre: string;
  slug: string;
  instrucciones: string | null;
}

export interface PedidoItem {
  id: number;
  producto_id: number;
  nombre: string;
  precio_unitario: string;
  cantidad: number;
  subtotal: string;
}

export interface Pedido {
  id: number;
  estado: string;
  total: string;
  direccion: string;
  telefono: string;
  notas: string | null;
  created_at: string;
  items: PedidoItem[];
  metodo_pago: { id: number; nombre: string; instrucciones: string | null } | null;
}

export interface NuevoPedido {
  metodo_pago_id: number;
  direccion: string;
  telefono: string;
  notas: string | null;
  items: { producto_id: number; cantidad: number }[];
}

@Injectable({ providedIn: 'root' })
export class PedidosApi {
  private http = inject(HttpClient);
  private base = 'http://localhost:8000/api';

  metodosPago(): Observable<MetodoPago[]> {
    return this.http.get<MetodoPago[]>(`${this.base}/metodos-pago`);
  }

  crear(datos: NuevoPedido): Observable<Pedido> {
    return this.http.post<Pedido>(`${this.base}/pedidos`, datos);
  }

  misPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${this.base}/pedidos`);
  }
}