import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authChildGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem('adminToken');

  if (token) {
    return true;
  } else {
    return router.parseUrl('/login');
  }
};
