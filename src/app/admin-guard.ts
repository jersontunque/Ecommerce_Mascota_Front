import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { Auth } from './auth';

// Deja pasar solo a usuarios con rol "admin"
export const adminGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  return auth.checkSession().pipe(
    map((haySesion) => {
      if (!haySesion) return router.createUrlTree(['/login']);
      if (auth.user()?.role !== 'admin') return router.createUrlTree(['/']);
      return true;
    }),
  );
};