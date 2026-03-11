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
            // التحقق من أننا لسنا في طلب تجديد توكن أو تسجيل دخول لمنع اللوب اللانهائي
            const isAuthRequest = req.url.includes('/refresh') || req.url.includes('/login');

            // 1. التحقق مما إذا كان الخطأ هو 401 (غير مصرح له) ولم نكن في طلب Auth
            if (error.status === 401 && isPlatformBrowser(platformId) && !isAuthRequest) {
                const refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken');

                if (refreshToken) {
                    // 2. محاولة تجديد التوكن
                    return authService.RefreshToken({ refreshToken }).pipe(
                        switchMap((res) => {
                            // 3. إعادة محاولة الطلب الأصلي بالتوكن الجديد
                            const clonedReq = req.clone({
                                setHeaders: {
                                    Authorization: `Bearer ${res.accessToken}`
                                }
                            });
                            return next(clonedReq);
                        }),
                        catchError((refreshError) => {
                            // 4. إذا فشل التجديد أيضاً، نقوم بتسجيل الخروج ومسح كل البيانات
                            localStorage.removeItem('usertoken');
                            localStorage.removeItem('refreshToken');
                            sessionStorage.removeItem('usertoken');
                            sessionStorage.removeItem('refreshToken');
                            
                            authService.updateLoginStatus(false);
                            
                            // توجيه تلقائي لصفحة الـ login
                            router.navigate(['/login']);
                            
                            return throwError(() => refreshError);
                        })
                    );
                }
            }

            // في حال وجود أي خطأ آخر، نتركه يمر كالمعتاد
            return throwError(() => error);
        })
    );
};
