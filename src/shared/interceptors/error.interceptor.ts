import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from 'auth';
import { catchError, switchMap, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const platformId = inject(PLATFORM_ID);
    const router = inject(Router);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            // بنأكد إننا مش في مرحلة تجديد التوكن أو تسجيل الدخول عشان ما ندخلش في دايرة مابتخلصش
            const isAuthRequest = req.url.includes('/refresh') || req.url.includes('/login');

            // 1. لو الخطأ 401 (مش مسموح له) وإحنا مش بنعمل Auth أصلاً
            if (error.status === 401 && isPlatformBrowser(platformId) && !isAuthRequest) {
                const refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken');

                if (refreshToken) {
                    // 2. نجرب نجدد التوكن (Refresh)
                    return authService.RefreshToken({ refreshToken }).pipe(
                        switchMap((res) => {
                            // 3. نعيد الطلب اللي فات تاني بالتوكن الجديد
                            const clonedReq = req.clone({
                                setHeaders: {
                                    Authorization: `Bearer ${res.accessToken}`
                                }
                            });
                            return next(clonedReq);
                        }),
                        catchError((refreshError) => {
                            // 4. لو التجديد كمان فشل، هنمسح كل الداتا ونطلعه بره (Logout)
                            localStorage.removeItem('usertoken');
                            localStorage.removeItem('refreshToken');
                            sessionStorage.removeItem('usertoken');
                            sessionStorage.removeItem('refreshToken');
                            
                            authService.updateLoginStatus(false);
                            
                            // نرجعه لصفحة الـ login أوتوماتيك
                            router.navigate(['/login']);
                            
                            return throwError(() => refreshError);
                        })
                    );
                }
            }

            // لو فيه أي غلطة تانية، سبها تعدي عادي
            return throwError(() => error);
        })
    );
};
