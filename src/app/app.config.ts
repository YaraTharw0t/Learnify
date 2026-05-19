import { AUTH_URL, ACADEMIC_URL, ATTENDANCE_URL, EXAM_URL, GRADE_URL, NOTIFICATION_URL, MESSAGE_URL, PROGRESS_URL, REPORTING_URL } from './../Tokens/API-Token';
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura';
import { MessageService } from 'primeng/api';
import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { env } from '../enviroment/env';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { authInterceptor } from '../shared/interceptors/auth.interceptor';
import { loadingInterceptor } from '../shared/interceptors/loading.interceptor';
import { errorInterceptor } from '../shared/interceptors/error.interceptor';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';


export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideAnimationsAsync(),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor, errorInterceptor, loadingInterceptor])
    ),
    {
      provide: AUTH_URL,
      useValue: env.apiUrlAuth,
    },
    {
      provide: ACADEMIC_URL,
      useValue: env.apiUrlAcademic,
    },
    {
      provide: ATTENDANCE_URL,
      useValue: env.apiUrlAttendance,
    },
    {
      provide: EXAM_URL,
      useValue: env.apiUrlExam,
    },
    {
      provide: GRADE_URL,
      useValue: env.apiUrlGrade,
    },
    {
      provide: NOTIFICATION_URL,
      useValue: env.apiUrlNotification,
    },
    {
      provide: MESSAGE_URL,
      useValue: env.apiUrlMessage,
    },
    {
      provide: PROGRESS_URL,
      useValue: env.apiUrlProgress,
    },
    {
      provide: REPORTING_URL,
      useValue: env.apiUrlReporting,
    },

    providePrimeNG({
      theme: {
        preset: Aura,
        options: {
          darkModeSelector: '.dark-mode'
        }
      }
    }),
    MessageService,
    provideCharts(withDefaultRegisterables()),
  ]
};
