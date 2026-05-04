import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const platformId = inject(PLATFORM_ID);

    if (isPlatformBrowser(platformId)) {
        // 0. Skip adding token for Login request (Refresh still needs the expired token)
        const isAuthRequest = req.url.includes('/login');

        // 1. Get the token from storage (checking both session and local)
        const token = localStorage.getItem('usertoken') || sessionStorage.getItem('usertoken');

        // 2. If a token exists and it's not an auth request, add the Authorization header
        if (token && !isAuthRequest) {
            const clonedReq = req.clone({
                setHeaders: {
                    'Authorization': `Bearer ${token.trim()}`,
                    'Accept': 'application/json'
                }
            });
            // Send the cloned request with the header
            return next(clonedReq);
        }
    }

    // 3. If there is no token (or we are not in browser), just send the original request
    return next(req);
};
