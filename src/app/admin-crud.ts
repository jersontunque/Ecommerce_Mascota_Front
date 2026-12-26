import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { EstadoCita } from './servicios';

@Injectable({ providedIn: 'root' })
export class AdminCrud {
  private http = inject(HttpClient);
  private base = 'http://localhost:8000/api/admin';

  // Productos (FormData por la imagen)
  crearProducto(fd: FormData) {
    return this.http.post(`${this.base}/productos`, fd);
  }
  actualizarProducto(id: number, fd: FormData) {
    fd.append('_method', 'PUT');
    return this.http.post(`${this.base}/productos/${id}`, fd);
  }
  eliminarProducto(id: number) {
    return this.http.delete(`${this.base}/productos/${id}`);
  }

  // Servicios
  crearServicio(datos: object) {
    return this.http.post(`${this.base}/servicios`, datos);
  }
  actualizarServicio(id: number, datos: object) {
    return this.http.put(`${this.base}/servicios/${id}`, datos);
  }
  eliminarServicio(id: number) {
    return this.http.delete(`${this.base}/servicios/${id}`);
  }

  // Horarios
  crearHorario(datos: object) {
    return this.http.post(`${this.base}/horarios`, datos);
  }
  actualizarHorario(id: number, datos: object) {
    return this.http.put(`${this.base}/horarios/${id}`, datos);
  }
  eliminarHorario(id: number) {
    return this.http.delete(`${this.base}/horarios/${id}`);
  }

  // Citas
  cambiarEstadoCita(id: number, estado: EstadoCita) {
    return this.http.patch(`${this.base}/citas/${id}/estado`, { estado });
  }
}