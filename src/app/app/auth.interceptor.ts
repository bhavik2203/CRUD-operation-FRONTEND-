import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  if (req.url.includes('/auth/')) return next(req);

  const withToken = () => auth.accessToken
    ? req.clone({ setHeaders: { Authorization: `Bearer ${auth.accessToken}` } })
    : req;

  return next(withToken()).pipe(catchError(err => {
    if (err.status !== 401 || !auth.refreshToken) return throwError(() => err);
    return auth.refresh().pipe(
      catchError(e => { auth.clear(); return throwError(() => e); }),
      switchMap(() => next(withToken())));
  }));
};