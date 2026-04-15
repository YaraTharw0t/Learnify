import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export const doctorGuardGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  
  if (isPlatformBrowser(platformId)) {
    // بنشوف الـ localStorage والـ sessionStorage على حسب هو اختار "Remember Me" ولا لأ
    const role = localStorage.getItem('roles') || sessionStorage.getItem('roles');
    
    if (role === 'Doctor') {
      return true;
    } else {
      router.navigate(['/login']);
      return false;
    }
  }

  return true;
};
