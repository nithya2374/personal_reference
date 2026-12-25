
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = typeof window !== 'undefined'
    ? localStorage.getItem('access_token') ?? localStorage.getItem('token')
    : null;

  req = req.clone({
    setHeaders: {
      'ngrok-skip-browser-warning': 'true',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  });

  return next(req);
};