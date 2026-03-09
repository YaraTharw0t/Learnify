import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const homeguardGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  if (isPlatformBrowser(platformId)) {
    const token = localStorage.getItem('usertoken') || sessionStorage.getItem('usertoken');

    if (token) {
      return true;
    } else {
      router.navigate(['/login']);
      return false;
    }


  }

  return true


};
