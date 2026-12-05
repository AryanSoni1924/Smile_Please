import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  let headers = req.headers.set('Accept', 'application/json');

  if (token) {
    headers = headers.set('Authorization', `Bearer ${token}`);
  }

  // NOTE: For FormData, we should NOT set Content-Type manually. 
  // Angular's HttpClient handles it automatically.
  // If the body is NOT FormData, we can set application/json if needed, 
  // but HttpClient usually handles JSON automatically as well.
  
  const authReq = req.clone({ headers });

  return next(authReq);
};
