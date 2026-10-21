import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(Auth);
  private router = inject(Router);

  showPassword = false;
  loading = false;
  errorMessage = '';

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

    this.loading = true;
    this.errorMessage = '';

    const { email, password, remember } = this.loginForm.getRawValue();

    this.auth
      .login({ email: email!, password: password!, remember: !!remember })
      .subscribe({
        next: () => {
          this.loading = false;
          // Cambia '/' por la ruta a la que quieras ir después del login
          this.router.navigate(['/']);
        },
        error: (err) => {
          this.loading = false;
          // Laravel responde 422 con { errors: { email: ['Credenciales incorrectas.'] } }
          this.errorMessage =
            err.status === 422
              ? err.error?.errors?.email?.[0] ?? 'Datos inválidos.'
              : 'No se pudo conectar con el servidor.';
        },
      });
  }
}