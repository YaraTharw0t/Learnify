import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export const adminGuardGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  
  if (isPlatformBrowser(platformId)) {
    // Check both localStorage and sessionStorage depending on "Remember Me"
    const role = localStorage.getItem('roles') || sessionStorage.getItem('roles');
    
    if (role === 'SuperAdmin' || role === 'Admin') {
      return true;
    } else {
      router.navigate(['/login']);
      return false;
    }
  }

  // By default, allow SSR to continue without routing logic preventing it
  return true;
};
