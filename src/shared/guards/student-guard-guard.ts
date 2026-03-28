import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const studentGuardGuard: CanActivateFn = (route, state) => {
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
    const role = localStorage.getItem('roles') || sessionStorage.getItem('roles');

    if (token && role === 'Student') { // أو يتم تغيير 'Student' للكلمة التي يرسلها الباك اند
      return true;
    } else if (token) {
      // لو مسجل دخول بس مش طالب (دكتور أو أدمن مسجل دخوله بالغلط على رابط الطالب)
      if (role === 'SuperAdmin' || role === 'Admin') router.navigate(['/Admin-dashboard']);
      else if (role === 'Doctor') router.navigate(['/Doctor-dashboard']);
      else router.navigate(['/login']);

      return false;
    } else {
      // لو مش مسجل دخول أصلاً
      router.navigate(['/login']);
      return false;
    }
  }

  return true;
};
