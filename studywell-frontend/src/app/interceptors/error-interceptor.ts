import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {

      const isAuthCall = req.url.includes('/auth/');
      let message = '';

      if (error.status === 0) {
        message = 'Tidak dapat terhubung ke server.';
      } else if (error.status === 401) {
        message = isAuthCall
          ? 'Email atau password salah.'
          : 'Sesi berakhir, silakan login lagi.';

        if (!isAuthCall) {
          localStorage.removeItem('token');
          localStorage.removeItem('studywell-login');
          router.navigate(['/login']);
        }
      } else if (error.status === 404) {
        message = 'Data atau alamat API tidak ditemukan.';
      } else if (error.status >= 500) {
        message = 'Terjadi kesalahan pada server.';
      } else {
        message = 'Terjadi kesalahan. Silakan coba lagi.';
      }

      console.error(message, error);

      return throwError(() => error);
    })
  );
};