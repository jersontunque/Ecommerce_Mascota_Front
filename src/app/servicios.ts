import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface Servicio {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string | null;
  precio: string;
  duracion_minutos: number;
  imagen_url: string | null;
  destacado: boolean;
}

// Un horario libre para reservar
export interface Espacio {
  hora_inicio: string; // "09:30"
  hora_fin: string;
}

export type EstadoCita = 'pendiente' | 'confirmada' | 'completada' | 'cancelada';

export interface Cita {
  id: number;
  servicio_id: number;
  nombre_mascota: string;
  fecha: string; // "2026-10-28"
  hora_inicio: string; // "09:30:00"
  hora_fin: string;
  estado: EstadoCita;
  precio: string;
  notas: string | null;
  servicio?: { id: number; nombre: string; duracion_minutos: number };
}

export interface NuevaCita {
  servicio_id: number;
  nombre_mascota: string;
  fecha: string;
  hora_inicio: string;
  notas?: string | null;
}

@Injectable({ providedIn: 'root' })
export class Servicios {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:8000/api';

  listar(soloDestacados = false) {
    let params = new HttpParams();
    if (soloDestacados) params = params.set('destacados', 1);

    return this.http.get<Servicio[]>(`${this.baseUrl}/servicios`, { params });
  }

  disponibilidad(servicioId: number, fecha: string) {
    const params = new HttpParams().set('servicio_id', servicioId).set('fecha', fecha);

    return this.http.get<Espacio[]>(`${this.baseUrl}/citas/disponibilidad`, { params });
  }

  crearCita(datos: NuevaCita) {
    return this.http.post<Cita>(`${this.baseUrl}/citas`, datos);
  }

  misCitas() {
    return this.http.get<Cita[]>(`${this.baseUrl}/citas`);
  }

  cancelarCita(id: number) {
    return this.http.patch<Cita>(`${this.baseUrl}/citas/${id}/cancelar`, {});
  }
}