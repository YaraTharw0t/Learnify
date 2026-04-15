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
    const role = localStorage.getItem('roles') || sessionStorage.getItem('roles');

    if (token && role === 'Student') { // أو غير 'Student' دي للكلمة اللي الباك إند بيبعتها
      return true;
    } else if (token) {
      // لو مسجل دخول بس طلع مش طالب (زي دكتور أو أدمن مثلاً دخل بالغلط على رابط الطالب)
      if (role === 'SuperAdmin' || role === 'Admin') router.navigate(['/Admin-dashboard']);
      else if (role === 'Doctor') router.navigate(['/Doctor-dashboard']);
      else router.navigate(['/login']);

      return false;
    } else {
      // لو مش مسجل دخول خالص
      router.navigate(['/login']);
      return false;
    }
  }

  return true;
};
