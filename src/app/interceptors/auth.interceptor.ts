import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { LoginService } from '../services/login.service';
import { catchError, switchMap, throwError } from 'rxjs';


// Prevent multiple refresh calls
let isRefreshing = false;

function isTokenExpiringSoon(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expTime = payload.exp * 1000;
    const currentTime = Date.now();
    return (expTime - currentTime) < 3 * 60 * 1000;
  } catch (e) {
    return false;
  }
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const loginService = inject(LoginService);
  const token = localStorage.getItem('adminToken');

  const attachToken = (tk: string | null) => {
    return tk ? req.clone({ headers: req.headers.set('Authorization', `Bearer ${tk}`) }) : req;
  };

  const handleRequest = (tk: string | null) => {
    const clonedReq = attachToken(tk);

    return next(clonedReq).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401 && !isRefreshing) {
          console.warn('🔁 Token expired. Trying to refresh using HttpOnly cookie...');
          isRefreshing = true;

          return loginService.refreshAccessToken().pipe(
            switchMap((res: any) => {
              const newToken = res.token;
              if (newToken) {
                localStorage.setItem('adminToken', newToken);
                isRefreshing = false;

                const retryReq = attachToken(newToken);
                return next(retryReq);
              } else {
                console.warn('❌ No token returned from refresh.');
                isRefreshing = false;
                return throwError(() => error);
              }
            }),
            catchError((refreshError) => {
              console.error('❌ Refresh failed. Logging out...');
              isRefreshing = false;
              localStorage.clear();
              return throwError(() => refreshError);
            })
          );
        }

        return throwError(() => error);
      })
    );
  };

  if (token && isTokenExpiringSoon(token)) {
    if (!isRefreshing) {
      console.log('⚠️ Token about to expire, refreshing...');
      isRefreshing = true;

      return loginService.refreshAccessToken().pipe(
        switchMap((res: any) => {
          const newToken = res.token;
          if (newToken) {
            localStorage.setItem('adminToken', newToken);
            isRefreshing = false;
            return handleRequest(newToken);
          } else {
            isRefreshing = false;
            return handleRequest(token); // use old token as fallback
          }
        }),
        catchError((err) => {
          isRefreshing = false;
          localStorage.clear();
          return throwError(() => err);
        })
      );
    } else {
      // If already refreshing, skip making another refresh call
      return handleRequest(token);
    }
  }

  return handleRequest(token);
};