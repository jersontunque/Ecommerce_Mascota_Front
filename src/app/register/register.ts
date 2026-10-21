import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../auth';

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return password === confirm ? null : { mismatch: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['./register.css'],
})
export class Register {
  private fb = inject(FormBuilder);
  private auth = inject(Auth);
  private router = inject(Router);

  showPassword = false;
  showConfirm = false;
  loading = false;
  errorMessage = '';

  registerForm = this.fb.group(
    {
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellido: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
      terms: [false, Validators.requiredTrue],
    },
    { validators: passwordsMatch }
  );

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const v = this.registerForm.getRawValue();

    // Laravel (tabla users por defecto) tiene una sola columna "name" de máximo 40 caracteres
    const name = `${v.nombre} ${v.apellido}`.trim();
    if (name.length > 40) {
      this.errorMessage = 'El nombre y apellido juntos no pueden superar los 40 caracteres.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.auth
      .register({
        name,
        email: v.email!,
        password: v.password!,
        password_confirmation: v.confirmPassword!,
      })
      .subscribe({
        next: () => {
          this.loading = false;
          // Laravel ya inició la sesión al registrar. Cambia '/' por tu ruta de inicio.
          this.router.navigate(['/']);
        },
        error: (err) => {
          this.loading = false;
          if (err.status === 422 && err.error?.errors) {
            // Toma el primer mensaje de error que devuelva Laravel
            const primero = Object.values(err.error.errors)[0] as string[];
            this.errorMessage = primero[0];
          } else {
            this.errorMessage = 'No se pudo conectar con el servidor.';
          }
        },
      });
  }
}