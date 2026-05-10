import { Component, inject, PLATFORM_ID, OnInit, signal, ElementRef, AfterViewInit, OnDestroy, HostListener } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { AuthService } from 'auth';
import { DoctorDashboardService } from '../../../../Services/doctor-dashboard.service';
import { MessageService } from '../../../../Services/message.service';
import { filter } from 'rxjs';
import { NotificationService } from '../../../../Services/notification.service';
import { NotificationDropdownComponent } from '../../../../shared/components/notification-dropdown/notification-dropdown.component';

@Component({
  selector: 'app-student-nav-bar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule, NotificationDropdownComponent],
  templateUrl: './student-navbar.html',
  styleUrl: './student-navbar.scss',
})
export class StudentNavbar implements OnInit, AfterViewInit, OnDestroy {

  private router = inject(Router);
  public authService = inject(AuthService);
  public dashboardService = inject(DoctorDashboardService); // Reusing logic for theme/lang
  public notificationService = inject(NotificationService);
  private messageService = inject(MessageService);
  private platformId = inject(PLATFORM_ID);
  private el = inject(ElementRef);

  isLoggedIn = signal(false);
  isHovering = signal(false);
  isSticky = signal(false);
  unreadCount = signal(0);
  private unreadInterval: any;
  private notificationInterval: any;

  // Appearance and Language from Service
  isDarkMode = this.dashboardService.isDarkMode;
  currentLang = this.dashboardService.currentLang;

  // ستايل المؤشر (العرض ومكانه)
  indicatorStyle = {
    width: '0px',
    left: '0px',
    opacity: '0'
  };

  ngOnInit() {
    this.authService.isLoggedIn$.subscribe((status: boolean) => {
      this.isLoggedIn.set(status);
      if (status) {
        this.fetchUnreadCount();
        this.fetchNotifications();
        this.startUnreadPolling();
        this.startNotificationPolling();
      } else {
        this.stopUnreadPolling();
        this.stopNotificationPolling();
      }
    });

    // تحديث مكان المؤشر عند تغيير الصفحة
    if (isPlatformBrowser(this.platformId)) {
      this.router.events.pipe(
        filter(event => event instanceof NavigationEnd)
      ).subscribe(() => {
        setTimeout(() => this.resetIndicator(), 100);
      });
    }
  }

  toggleDarkMode() {
    this.dashboardService.toggleDarkMode();
  }

  changeLanguage(lang: string) {
    this.dashboardService.setLanguage(lang);
  }

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      // إعطاء وقت لـ Angular حتى ينهي بناء الـ DOM
      setTimeout(() => this.resetIndicator(), 500);
    }
  }

  @HostListener('window:resize')
  onResize() {
    this.resetIndicator();
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    if (isPlatformBrowser(this.platformId)) {
      const scrollOffset = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
      this.isSticky.set(scrollOffset > 50);
    }
  }

  ngOnDestroy() {
    this.stopUnreadPolling();
    this.stopNotificationPolling();
  }

  private fetchUnreadCount() {
    if (!this.isLoggedIn()) return;
    this.messageService.getConversations().subscribe({
      next: (res: any) => {
        const rawData = res.data || res || [];
        const items = Array.isArray(rawData) ? rawData : (rawData.items || []);
        
        // Summing up unread count using all possible field names from API
        const total = items.reduce((sum: number, conv: any) => {
          const count = conv.unreadCount || conv.unread_count || conv.unReadCount || conv.unread || 0;
          return sum + count;
        }, 0);
        
        this.unreadCount.set(total);
      },
      error: () => console.warn('Could not fetch unread count')
    });
  }

  private startUnreadPolling() {
    this.stopUnreadPolling();
    this.unreadInterval = setInterval(() => this.fetchUnreadCount(), 5000); // 5 seconds for more "real-time" feel
  }

  private stopUnreadPolling() {
    if (this.unreadInterval) clearInterval(this.unreadInterval);
  }

  private fetchNotifications() {
    if (!this.isLoggedIn()) return;
    this.notificationService.getNotifications().subscribe();
  }

  private startNotificationPolling() {
    this.stopNotificationPolling();
    this.notificationInterval = setInterval(() => this.fetchNotifications(), 30000);
  }

  private stopNotificationPolling() {
    if (this.notificationInterval) clearInterval(this.notificationInterval);
  }

  // تحريك المؤشر للعنصر الذي يقف عليه الماوس
  moveIndicator(target: any) {
    if (isPlatformBrowser(this.platformId) && window.innerWidth < 992) return;
    
    const el = (target as HTMLElement).closest('a') as HTMLElement;
    if (!el) return;

    this.indicatorStyle = {
      width: `${el.offsetWidth}px`,
      left: `${el.offsetLeft}px`,
      opacity: '1'
    };
  }

  // إعادة المؤشر للعنصر النشط (Active) عند خروج الماوس
  resetIndicator() {
    if (!isPlatformBrowser(this.platformId)) return;
    if (window.innerWidth < 992) {
      this.indicatorStyle = { ...this.indicatorStyle, opacity: '0' };
      return;
    }

    const navList = this.el.nativeElement.querySelector('.navbar-nav');
    if (!navList) return;

    // البحث عن الرابط الذي يحمل كلاس الـ Active
    const activeLink = navList.querySelector('.active-router') as HTMLElement;

    if (activeLink) {
      this.indicatorStyle = {
        width: `${activeLink.offsetWidth}px`,
        left: `${activeLink.offsetLeft}px`,
        opacity: '1'
      };
    } else {
      // لو مفيش عنصر نشط (مثلاً في صفحة الـ Login) بمخفي المؤشر
      this.indicatorStyle = {
        ...this.indicatorStyle,
        opacity: '0'
      };
    }
  }

  logOut() {
    const refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken');
    const token = localStorage.getItem('usertoken') || sessionStorage.getItem('usertoken');

    if (token || refreshToken) {
      this.authService.Logout({ token: token || '', refreshToken: refreshToken || '' }).subscribe({
        next: () => {
          this.router.navigate(['/login']);
        },
        error: () => {
          this.forceLogout();
        }
      });
    } else {
      this.forceLogout();
    }
  }

  private forceLogout() {
    localStorage.removeItem('usertoken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('roles'); // بنمسح الـ roles
    sessionStorage.removeItem('usertoken');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('roles'); // بنمسح الـ roles من الـ session
    this.authService.updateLoginStatus(false);
    this.router.navigate(['/login']);
  }

}
