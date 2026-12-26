import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Paginado } from './productos';
import { EstadoCita } from './servicios';

export interface ServicioAdmin {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: string;
  duracion_minutos: number;
  imagen_url: string | null;
  activo: boolean;
  destacado: boolean;
}

export interface Horario {
  id: number;
  dia_semana: number; // 1 = lunes ... 7 = domingo
  hora_inicio: string; // "09:00:00"
  hora_fin: string;
  capacidad: number;
  activo: boolean;
}

export interface CitaAdmin {
  id: number;
  nombre_mascota: string;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  estado: EstadoCita;
  precio: string;
  notas: string | null;
  user?: { id: number; name: string; email: string };
  servicio?: { id: number; nombre: string; duracion_minutos: number };
}

export interface FiltrosCitas {
  estado?: string;
  fecha?: string;
  page?: number;
}

@Injectable({ providedIn: 'root' })
export class AdminApi {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:8000/api/admin';

  listarServicios() {
    return this.http.get<ServicioAdmin[]>(`${this.baseUrl}/servicios`);
  }

  listarHorarios() {
    return this.http.get<Horario[]>(`${this.baseUrl}/horarios`);
  }

  listarCitas(filtros: FiltrosCitas = {}) {
    let params = new HttpParams();
    if (filtros.estado) params = params.set('estado', filtros.estado);
    if (filtros.fecha) params = params.set('fecha', filtros.fecha);
    if (filtros.page) params = params.set('page', filtros.page);

    return this.http.get<Paginado<CitaAdmin>>(`${this.baseUrl}/citas`, { params });
  }
}