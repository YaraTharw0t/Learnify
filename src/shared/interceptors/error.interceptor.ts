import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from 'auth';
import { catchError, switchMap, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            // 1. التحقق مما إذا كان الخطأ هو 401 (غير مصرح له)
            if (error.status === 401) {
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
                            // 4. إذا فشل التجديد أيضاً، نقوم بتسجيل الخروج
                            authService.updateLoginStatus(false);
                            // يمكن إضافة توجيه لصفحة الـ login هنا لو لزم الأمر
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
