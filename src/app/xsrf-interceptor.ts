import { HttpInterceptorFn } from '@angular/common/http';

const API_URL = 'http://localhost:8000';

export const xsrfInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(API_URL)) return next(req);

  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
  const headers: Record<string, string> = {};
  if (match) headers['X-XSRF-TOKEN'] = decodeURIComponent(match[1]);

  return next(req.clone({ withCredentials: true, setHeaders: headers }));
};