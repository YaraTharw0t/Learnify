import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export const doctorGuardGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  
  if (isPlatformBrowser(platformId)) {
    // Check both localStorage and sessionStorage depending on "Remember Me"
    const role = localStorage.getItem('roles') || sessionStorage.getItem('roles');
    
    if (role === 'Doctor') {
      // If we're already trying to go to Doctor-dashboard, we shouldn't redirect again (prevents loops)
      if (state.url !== '/Doctor-dashboard') {
        router.navigate(['/Doctor-dashboard']);
      }
      return true;
    } else {
      router.navigate(['/login']);
      return false;
    }
  }

  return true;
};
