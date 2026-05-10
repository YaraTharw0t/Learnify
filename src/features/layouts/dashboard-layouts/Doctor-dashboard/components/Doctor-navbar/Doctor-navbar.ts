import { Component, EventEmitter, Output, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DoctorDashboardService } from '../../../../../Services/doctor-dashboard.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-doctor-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './Doctor-navbar.html',
  styleUrl: './Doctor-navbar.scss',
})
export class DoctorNavbar implements OnInit {
  @Output() toggleSidebar = new EventEmitter<void>();
  private service = inject(DoctorDashboardService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  unreadCount = this.service.unreadCount;
  unreadMessagesCount = this.service.unreadMessagesCount;
  currentUser = this.service.currentUser;
  private interval: any;

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.service.getNotifications(1, 20).subscribe();
      this.service.getConversations(1, 20).subscribe();
      
      this.interval = setInterval(() => {
        this.service.getNotifications(1, 20).subscribe();
        this.service.getConversations(1, 20).subscribe();
      }, 5000); // 5 seconds for "real-time" responsiveness
    }
  }

  ngOnDestroy() {
    if (this.interval) clearInterval(this.interval);
  }

  navigateToMessages() {
    this.router.navigate(['/Doctor-dashboard/messages']);
  }

  get isDarkMode() {
    return this.service.isDarkMode();
  }

  get currentLang() {
    return this.service.currentLang();
  }

  toggleDarkMode() {
    this.service.toggleDarkMode();
  }

  setLanguage(lang: string) {
    this.service.setLanguage(lang);
  }

  onToggleSidebar() {
    this.toggleSidebar.emit();
  }

  getPageTitle(): string {
    const url = this.router.url;
    if (url.includes('/messages')) return 'messages';
    if (url.includes('/my-courses')) return 'my_courses';
    if (url.includes('/attendance')) return 'attendance';
    if (url.includes('/quizzes')) return 'quizzes';
    if (url.includes('/grades')) return 'grades';
    if (url.includes('/notifications')) return 'notifications';
    if (url.includes('/settings')) return 'settings';
    return 'dashboard';
  }

  getUserName(): string {
    const user = this.currentUser();
    if (user?.fullName) return user.fullName;
    if (user?.firstName) return `${user.firstName} ${user.lastName || ''}`;
    return 'Doctor';
  }

  getUserRole(): string {
    const user = this.currentUser();
    return user?.role || this.t('role') || 'Doctor';
  }

  getUserImage(): string {
    const user = this.currentUser();
    const img = user?.profileImageUrl || user?.image || user?.thumbnail;
    return this.service.getProfileImageUrl(img);
  }

  t(key: string): string {
    return this.service.translate(key);
  }
}
