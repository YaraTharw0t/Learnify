import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, NavigationStart, NavigationEnd, NavigationCancel, NavigationError, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../shared/services/loading.service';
import { Toast } from 'primeng/toast';
import { AdminDashboardService } from '../features/Services/admin-dashboard.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, Toast],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly title = signal('Learnify');

  // Inject the global loading service
  public loadingService = inject(LoadingService);
  private router = inject(Router);

  constructor() {
  }


  ngOnInit() {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        // التحقق من المسار: لا تظهر شاشة التحميل الكاملة عند التنقل لصفحات الـ Auth
        const isAuthRoute = event.url.includes('/login') ||
          event.url.includes('/ActivateAccount') ||
          event.url.includes('/forgetpass');

        if (!isAuthRoute) {
          this.loadingService.show('full-screen');
        }
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        // إخفاء الشاشة بعد ثانية واحدة لضمان تجربة مستخدم ناعمة
        setTimeout(() => {
          if (this.loadingService.loadingType() === 'full-screen') {
            this.loadingService.hide();
          }
        }, 1000);
      }
    });
  }
}
