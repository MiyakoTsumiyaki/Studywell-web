import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {

      let message = '';

      if (error.status === 0) {
        message = 'Tidak dapat terhubung ke server.';
      } else if (error.status === 401) {
        message = 'Email atau password salah.';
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