import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

export const adminGuard: CanActivateFn = () => {

  const router = inject(Router);
  const token = localStorage.getItem('token');

  if (!token) {
    return router.createUrlTree(['/login']);
  }

  try {
    const payload: any = JSON.parse(atob(token.split('.')[1]));

    console.log('Payload do token:', payload); // 👈 temporário

    if (Number(payload.is_admin) === 1) {
      return true;
    }

  } catch (error) {
    console.error('Erro ao decodificar token', error);
  }

  return router.createUrlTree(['/ranking']);
};