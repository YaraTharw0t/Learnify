import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export const adminGuardGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  
  if (isPlatformBrowser(platformId)) {
    // بنشوف الـ localStorage والـ sessionStorage على حسب هو اختار "Remember Me" ولا لأ
    const rolesStr = localStorage.getItem('roles') || sessionStorage.getItem('roles');
    let role = '';
    
    if (rolesStr) {
      try {
        const parsed = JSON.parse(rolesStr);
        role = Array.isArray(parsed) ? parsed[0] : parsed;
      } catch {
        role = rolesStr;
      }
    }
    
    if (role === 'SuperAdmin' || role === 'Admin') {
      return true;
    } else {
      router.navigate(['/']); // ارجع للرئيسية لو مش أدمن
      return false;
    }
  }

  // بشكل افتراضي، بنسيب الـ SSR يكمل من غير ما الـ routing يمنعه
  return true;
};
