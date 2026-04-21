import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const guestGuard: CanActivateFn = (route, state) => {
    const router = inject(Router);
    const platformId = inject(PLATFORM_ID);

    if (isPlatformBrowser(platformId)) {
        // بنشوف الـ local والـ session storage
        const token = localStorage.getItem('usertoken') || sessionStorage.getItem('usertoken');
        const role = localStorage.getItem('roles') || sessionStorage.getItem('roles');

        if (token) {
            if (role === 'SuperAdmin' || role === 'Admin') {
                router.navigate(['/Admin-dashboard']);
            } else if (role === 'Doctor') {
                router.navigate(['/Doctor-dashboard']);
            } else {
                router.navigate(['/home']);
            }
            return false;
        } else {
            return true;
        }
    }

    return true;
};
