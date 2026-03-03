import { BASE_URL } from './../../projects/auth/src/lib/baseurl';
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { env } from '../enviroment/env';
import { provideHttpClient, withFetch } from '@angular/common/http';


export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
provideClientHydration(withEventReplay()),
    provideHttpClient(withFetch()),
    {
      
      provide :BASE_URL,
      useValue :env.apiUrl
    },
     providePrimeNG({
            theme: {
                preset: Aura
            }
        })
        ,
  ]
};
