import { CanActivateFn } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

function hasStoredToken(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const token = localStorage.getItem('access_token') ?? localStorage.getItem('token');
  return !!token && token !== 'undefined' && token !== 'null';
}

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  if (!hasStoredToken()) {
    return router.parseUrl('/login');
  }

  return true;
};
