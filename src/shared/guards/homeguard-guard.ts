import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const homeguardGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // 1. القائمة البيضاء للصفحات العامة التي لا تتطلب تسجيل دخول
  const publicPages = ['/about', '/contact'];

  if (isPlatformBrowser(platformId)) {
    // 2. إذا كانت الصفحة الحالية عامة، اسمح بالدخول فوراً
    if (publicPages.includes(state.url)) {
      return true;
    }

    const token = localStorage.getItem('usertoken') || sessionStorage.getItem('usertoken');

    if (token) {
      return true;
    } else {
      router.navigate(['/login']);
      return false;
    }
  }

  return true;
};
