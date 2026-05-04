import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const studentGuardGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // 1. دي لستة الصفحات اللي أي حد يقدر يدخلها من غير تسجيل دخول
  const publicPages = ['/about', '/contact'];

  if (isPlatformBrowser(platformId)) {
    // 2. لو الصفحة دي عادية، خليه يدخل علطول
    if (publicPages.includes(state.url)) {
      return true;
    }

    const token = localStorage.getItem('usertoken') || sessionStorage.getItem('usertoken');
    let rolesStr = localStorage.getItem('roles') || sessionStorage.getItem('roles');
    let role = '';
    
    if (rolesStr) {
      try {
        const parsed = JSON.parse(rolesStr);
        role = Array.isArray(parsed) ? parsed[0] : parsed;
      } catch {
        role = rolesStr;
      }
    }

    if (token && role === 'Student') { 
      return true;
    } else if (token) {
      // لو مسجل دخول بس طلع مش طالب
      if (role === 'SuperAdmin' || role === 'Admin') router.navigate(['/Admin-dashboard']);
      else if (role === 'Doctor') router.navigate(['/Doctor-dashboard']);
      else router.navigate(['/']); // ارجع للرئيسية لو مش معروف

      return false;
    } else {
      router.navigate(['/']);
      return false;
    }
  }

  return true;
};
