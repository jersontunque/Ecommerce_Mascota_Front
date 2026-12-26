import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface Categoria {
  id: number;
  nombre: string;
  slug: string;
}

export interface Producto {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string | null;
  marca: string | null;
  precio: string;
  precio_oferta: string | null;
  stock: number;
  ventas: number;
  imagen_url: string | null;
  destacado: boolean;
  categoria: Categoria | null;
}

// Formato que devuelve paginate() de Laravel
export interface Paginado<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}

export interface FiltrosProductos {
  categoria?: string;
  buscar?: string;
  page?: number;
}

@Injectable({ providedIn: 'root' })
export class Productos {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:8000/api';

  listar(filtros: FiltrosProductos = {}) {
    let params = new HttpParams();
    if (filtros.categoria) params = params.set('categoria', filtros.categoria);
    if (filtros.buscar) params = params.set('buscar', filtros.buscar);
    if (filtros.page) params = params.set('page', filtros.page);

    return this.http.get<Paginado<Producto>>(`${this.baseUrl}/productos`, { params });
  }

  masVendidos() {
    return this.http.get<Producto[]>(`${this.baseUrl}/productos/mas-vendidos`);
  }

  categorias() {
    return this.http.get<Categoria[]>(`${this.baseUrl}/categorias`);
  }
}