import { BASE_URL } from 'auth';
import { BASE_URL_MAIN } from '../features/base/baseurl';
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { env } from '../enviroment/env';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { authInterceptor } from '../shared/interceptors/auth.interceptor';
import { loadingInterceptor } from '../shared/interceptors/loading.interceptor';
import { errorInterceptor } from '../shared/interceptors/error.interceptor';


export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor, errorInterceptor, loadingInterceptor])
    ),
    {
      provide: BASE_URL,
      useValue: env.apiUrlAuth,
    },
    {
      provide: BASE_URL_MAIN,
      useValue: env.apiUrlMain,
    },
    providePrimeNG({
      theme: {
        preset: Aura
      }
    })
    ,
  ]
};
