import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { catchError, map, of, switchMap, tap } from 'rxjs';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'cliente' | 'admin';
}

export interface LoginData {
  email: string;
  password: string;
  remember?: boolean;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

@Injectable({ providedIn: 'root' })
export class Auth {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:8000';

  user = signal<User | null>(null);

  login(data: LoginData) {
    // 1) pedir la cookie CSRF  2) hacer el login
    return this.http.get(`${this.baseUrl}/sanctum/csrf-cookie`).pipe(
      switchMap(() => this.http.post<User>(`${this.baseUrl}/api/login`, data)),
      tap((user) => this.user.set(user))
    );
  }

  register(data: RegisterData) {
    return this.http.get(`${this.baseUrl}/sanctum/csrf-cookie`).pipe(
      switchMap(() => this.http.post<User>(`${this.baseUrl}/api/register`, data)),
      tap((user) => this.user.set(user))
    );
  }

  logout() {
    return this.http
      .post(`${this.baseUrl}/api/logout`, {})
      .pipe(tap(() => this.user.set(null)));
  }

  // Pregunta al backend si la sesión sigue activa (útil al recargar la página)
  checkSession() {
    return this.http.get<User>(`${this.baseUrl}/api/user`).pipe(
      tap((user) => this.user.set(user)),
      map(() => true),
      catchError(() => {
        this.user.set(null);
        return of(false);
      })
    );
  }
}