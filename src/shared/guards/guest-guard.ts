import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const guestGuard: CanActivateFn = (route, state) => {
    const router = inject(Router);
    const platformId = inject(PLATFORM_ID);

    if (isPlatformBrowser(platformId)) {
        // Check both local and session storage
        const token = localStorage.getItem('usertoken') || sessionStorage.getItem('usertoken');

        if (token) {
            router.navigate(['/home']);
            return false;
        } else {
            return true;
        }
    }

    return true;
};
