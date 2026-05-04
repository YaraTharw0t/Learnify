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

    // 1. ملاحظة: شلنا اللودر من هنا عشان ميبقاش مزعج في كل نداء API
    // اللودر الكبير دلوقتى شغال بس مع الـ Router وقت التنقل بين الصفحات الأساسية
    
    // 2. نبعت الـ request للباك إند
    return next(req).pipe(
        finalize(() => {
            // اللودر هيختفي لو كان شغال من الـ Router أو لو فيه حاجة تانية شغلته
        })
    );
};
