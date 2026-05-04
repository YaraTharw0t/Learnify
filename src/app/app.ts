import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { Router, NavigationStart, NavigationEnd, NavigationCancel, NavigationError, RouterOutlet } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { LoadingService } from '../shared/services/loading.service';
import { Toast } from 'primeng/toast';
import { LoaderComponent } from '../shared/loader/loader';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, Toast, LoaderComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly title = signal('Learnify');

  public loadingService = inject(LoadingService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  constructor() {
    // مراقبة حركة الصفحات من أول لحظة في الـ Constructor عشان ميفوتناش أول تحميل
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        if (!this.isAuthRoute(event.url)) {
          this.loadingService.show('full-screen');
        }
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        setTimeout(() => {
          this.loadingService.reset();
        }, 400);
      }
    });
  }

  ngOnInit() {
    // التحقق من المتصفح قبل تشغيل أي كود يعتمد على localStorage أو document أو window
    if (isPlatformBrowser(this.platformId)) {
      this.initThemeAndLang();
    }
  }

  private isAuthRoute(url: string): boolean {
    return url.includes('/login') ||
      url.includes('/register') ||
      url.includes('/ActivateAccount') ||
      url.includes('/forgetpass') ||
      url.includes('/resetpass');
  }

  private initThemeAndLang() {
    if (isPlatformBrowser(this.platformId)) {
      const theme = localStorage.getItem('theme');
      if (theme === 'dark') {
        document.documentElement.classList.add('dark-mode');
        document.body.classList.add('dark-mode');
      }

      const lang = localStorage.getItem('lang') || 'en';
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = lang;
    }
  }
}
