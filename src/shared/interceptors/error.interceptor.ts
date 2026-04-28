import { HttpErrorResponse, HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from 'auth';
import { catchError, switchMap, throwError, BehaviorSubject, filter, take, Observable } from 'rxjs';
import { MessageService } from 'primeng/api';

// متغيرات للتحكم في عملية التجديد المتزامنة
let isRefreshing = false;
const refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);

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

// دالة التعامل مع خطأ 401 بشكل احترافي
function handle401Error(req: HttpRequest<any>, next: HttpHandlerFn, authService: AuthService, router: Router, messageService: MessageService): Observable<any> {
    if (!isRefreshing) {
        isRefreshing = true;
        refreshTokenSubject.next(null);

        const refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken');
        const currentToken = localStorage.getItem('usertoken') || sessionStorage.getItem('usertoken');
        
        console.warn('Learnify Auth Debug: 401 detected!', { 
            url: req.url, 
            hasToken: !!currentToken,
            hasRefreshToken: !!refreshToken 
        });

        // إذا لم يكن هناك توكن من الأساس، فهذا يعني أن المستخدم زائر وتم طلب رابط يحتاج صلاحيات.
        // في هذه الحالة، لا نظهر رسالة "Session Expired" المزعجة، بل نوجهه لصفحة الدخول فقط بهدوء.
        if (!currentToken && !refreshToken) {
            router.navigate(['/login']);
            return throwError(() => new Error('Unauthorized request by anonymous user'));
        }

        if (refreshToken) {
            return authService.RefreshToken({ 
                token: currentToken || '', 
                refreshToken: refreshToken 
            }).pipe(
                switchMap((res: any) => {
                    // محاولة استخراج التوكن بأقصى مرونة ممكنة من كل المسارات المتوقعة
                    const newToken = res.accessToken || res.data?.accessToken || res.data?.data?.accessToken || 
                                     res.token || res.data?.token || res.data?.data?.token ||
                                     (typeof res.data === 'string' ? res.data : null);
                    
                    if (newToken) {
                        console.log('Learnify Auth Debug: Refresh successful. New Token:', (newToken as string).substring(0, 10) + '...');
                        isRefreshing = false;
                        refreshTokenSubject.next(newToken);
                        return next(addTokenHeader(req, newToken));
                    } else {
                        console.error('Learnify Auth Debug: Refresh succeeded but newToken is MISSING in response!', res);
                        throw new Error('New token not found');
                    }
                }),
                catchError((err) => {
                    console.error('Learnify Auth Debug: Refresh API call FAILED.', err);
                    isRefreshing = false;
                    refreshTokenSubject.next(null);
                    handleLogout(authService, router, messageService);
                    return throwError(() => err);
                })
            );
        } else {
            console.error('Learnify Auth Debug: No Refresh Token found in storage. Redirecting...');
            handleLogout(authService, router, messageService);
            return throwError(() => new Error('No refresh token available'));
        }
    } else {
        console.log('Learnify Auth Debug: Refresh in progress, queuing request:', req.url);
        return refreshTokenSubject.pipe(
            filter(token => token !== null),
            take(1),
            switchMap((token) => {
                console.log('Learnify Auth: Token received from queue. Retrying request now...');
                return next(addTokenHeader(req, token));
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
