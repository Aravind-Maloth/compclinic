import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';


interface DecodedToken {
  exp: number;
  role?: string;
  [key: string]: any;
}
export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem('adminToken');

  //  No token at all
  if (!token) {
    console.warn('Access denied: No token found');
    return router.parseUrl('/login');
  }

  try {
    const decoded = jwtDecode<DecodedToken>(token);

    //  Missing exp or invalid
    if (!decoded.exp || decoded.exp * 1000 < Date.now()) {
      console.warn('Access denied: Token expired');
      localStorage.removeItem('adminToken');
      return router.parseUrl('/login');
    }

    //  Invalid role
    if (decoded.role !== 'ROLE_ADMIN') {
      console.warn('Access denied: Invalid role');
      return router.parseUrl('/login');
    }

    //  Token is valid, role is correct
    return true;

  } catch (error) {
    console.error('Access denied: Invalid token format', error);
    localStorage.removeItem('adminToken');
    return router.parseUrl('/login');
  }
};
