import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Paginado, Producto } from './productos';

// En el panel de admin el producto también trae si está activo o no
export interface ProductoAdmin extends Producto {
  activo: boolean;
}

@Injectable({ providedIn: 'root' })
export class AdminProductos {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:8000/api/admin';

  listar(buscar?: string, page?: number) {
    let params = new HttpParams();
    if (buscar) params = params.set('buscar', buscar);
    if (page) params = params.set('page', page);

    return this.http.get<Paginado<ProductoAdmin>>(`${this.baseUrl}/productos`, { params });
  }
}