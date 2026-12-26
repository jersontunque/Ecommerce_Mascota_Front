import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(Auth);
  private router = inject(Router);

  // Signals: la pantalla se actualiza sola aunque la app no use zone.js
  showPassword = signal(false);
  loading = signal(false);
  errorMessage = signal('');

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    remember: [false],
  });

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const { email, password, remember } = this.loginForm.getRawValue();

    this.auth
      .login({ email: email!, password: password!, remember: !!remember })
      .subscribe({
        next: (user) => {
          this.loading.set(false);
          // El admin va a su panel; el cliente, a la tienda
          this.router.navigate([user.role === 'admin' ? '/admin' : '/']);
        },
        error: (err) => {
          this.loading.set(false);
          console.error('Error de login:', err); // puedes quitar esta línea cuando todo funcione

          if (err.status === 422) {
            this.errorMessage.set(err.error?.errors?.email?.[0] ?? 'Datos inválidos.');
          } else if (err.status === 419) {
            this.errorMessage.set('La sesión de seguridad expiró. Recarga la página e inténtalo de nuevo.');
          } else if (err.status === 0) {
            this.errorMessage.set('No se pudo conectar con el servidor.');
          } else {
            this.errorMessage.set(`Ocurrió un error inesperado (código ${err.status}).`);
          }
        },
      });
  }
}