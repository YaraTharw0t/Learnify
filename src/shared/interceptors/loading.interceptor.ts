import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';

export const loadingInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next) => {
    // بنستعمل الـ LoadingService عشان نتحكم في اللودر اللي بيظهر في الموقع كله
    const loadingService = inject(LoadingService);

    // بنفوت اللودر الكبير في فورمات الـ Auth عشان هما ليهم لودراتهم الخاصة الـ 3D
    const skipGlobalLoader = req.url.includes('/login') ||
        req.url.includes('/activate') ||
        req.url.includes('/forgot-password') ||
        req.url.includes('/resend-otp') ||
        req.url.includes('/verify-otp') ||
        req.url.includes('/reset-password') ||
        req.url.includes('/logout') ||
        req.url.includes('/refresh') ||
        req.urlWithParams.includes('skipLoader=true');

    // 1. نشغل اللودر قبل حتى ما نبعت الـ request
    if (!skipGlobalLoader) {
        // بنستعمل هنا الـ full-screen عشان دي طلبات الـ API العامة زي ما اليوزر طلب
        loadingService.show('full-screen');
    }

    // 2. نبعت الـ request للباك إند
    return next(req).pipe(
        // 3. الـ finalize ده جزء في RxJS بيشتغل ديما لما الـ request يخلص بالنجاح أو حتى لو فشل. إحنا بنستعمله هنا عشان نتأكد إن اللودر يختفي في كل الحالات.
        finalize(() => {
            if (!skipGlobalLoader) {
                loadingService.hide();
            }
        })
    );
};
