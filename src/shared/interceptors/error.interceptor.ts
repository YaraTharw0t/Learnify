import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from 'auth';
import { catchError, switchMap, throwError, BehaviorSubject, filter, take, Observable } from 'rxjs';
import { MessageService } from 'primeng/api';

const REFRESH_FAILED = 'REFRESH_FAILED';

let isRefreshing = false;
const refreshTokenSubject: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null);

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const platformId = inject(PLATFORM_ID);
    const router = inject(Router);
    const messageService = inject(MessageService);

    return next(req).pipe(
        catchError((error: HttpErrorResponse) => {
            const isAuthRequest = req.url.includes('/refresh') || req.url.includes('/login');

            if (error.status === 401 && isPlatformBrowser(platformId) && !isAuthRequest) {
                return handle401Error(req, next, authService, router, messageService);
            }

            return throwError(() => error);
        })
    );
};

function handle401Error(req: HttpRequest<any>, next: HttpHandlerFn, authService: AuthService, router: Router, messageService: MessageService): Observable<any> {
    if (!isRefreshing) {
        isRefreshing = true;
        refreshTokenSubject.next(null);

        const refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken');
        const currentToken = localStorage.getItem('usertoken') || sessionStorage.getItem('usertoken');

        if (!currentToken && !refreshToken) {
            isRefreshing = false;
            refreshTokenSubject.next(REFRESH_FAILED);
            router.navigate(['/login']);
            return throwError(() => new Error('Unauthorized request by anonymous user'));
        }

        if (refreshToken) {
            return authService.RefreshToken({
                refreshToken: refreshToken
            }).pipe(
                switchMap((res: any) => {
                    const newToken = res.accessToken || res.data?.accessToken || res.data?.data?.accessToken ||
                                     res.token || res.data?.token || res.data?.data?.token ||
                                     (typeof res.data === 'string' ? res.data : null);

                    if (newToken) {
                        isRefreshing = false;
                        refreshTokenSubject.next(newToken);
                        return next(addTokenHeader(req, newToken));
                    } else {
                        throw new Error('New token not found in refresh response');
                    }
                }),
                catchError((err) => {
                    isRefreshing = false;
                    refreshTokenSubject.next(REFRESH_FAILED);
                    handleLogout(authService, router, messageService);
                    return throwError(() => err);
                })
            );
        } else {
            isRefreshing = false;
            refreshTokenSubject.next(REFRESH_FAILED);
            handleLogout(authService, router, messageService);
            return throwError(() => new Error('No refresh token available'));
        }
    } else {
        return refreshTokenSubject.pipe(
            filter(token => token !== null),
            take(1),
            switchMap((token) => {
                if (token === REFRESH_FAILED) {
                    return throwError(() => new Error('Token refresh failed'));
                }
                return next(addTokenHeader(req, token!));
            })
        );
    }
}

// دالة لإضافة التوكن الجديد للطلب
function addTokenHeader(request: HttpRequest<any>, token: string) {
    return request.clone({
        setHeaders: {
            Authorization: `Bearer ${token}`
        }
    });
}

// دالة تسجيل الخروج وتنظيف الداتا
function handleLogout(authService: AuthService, router: Router, messageService: MessageService) {
    messageService.add({ 
        severity: 'error', 
        summary: 'Session Expired', 
        detail: 'Your session has expired. Please login again to continue.',
        sticky: true
    });

    localStorage.removeItem('usertoken');
    localStorage.removeItem('refreshToken');
    sessionStorage.removeItem('usertoken');
    sessionStorage.removeItem('refreshToken');
    authService.updateLoginStatus(false);
    
    // التوجيه الفوري لصفحة تسجيل الدخول عشان المستخدم ميفضلش في صفحة مكسورة
    router.navigate(['/login']);
}
