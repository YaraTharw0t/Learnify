import { HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';

export const loadingInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next) => {
    // Inject the LoadingService to control the global loader
    const loadingService = inject(LoadingService);

    // Skip the global API loader for Auth forms since they use their own local 3D loaders
    const skipGlobalLoader = req.url.includes('/login') ||
        req.url.includes('/activate') ||
        req.url.includes('/forgot-password') ||
        req.url.includes('/resend-otp') ||
        req.url.includes('/verify-otp') ||
        req.url.includes('/reset-password') ||
        req.url.includes('/logout') ||
        req.url.includes('/refresh');

    // 1. Show the loader before the request is even sent
    if (!skipGlobalLoader) {
        // We use full-screen here for global API requests per user request
        loadingService.show('full-screen');
    }

    // 2. Pass the request to the next handler (the backend)
    return next(req).pipe(
        // 3. finalize() is an RxJS operator that ALWAYS runs when the Observable completes,
        // whether the request succeeds or fails (errors out). We use it to ensure the loader is hidden.
        finalize(() => {
            if (!skipGlobalLoader) {
                loadingService.hide();
            }
        })
    );
};
