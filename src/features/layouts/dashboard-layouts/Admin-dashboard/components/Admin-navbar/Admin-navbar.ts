import { Component, EventEmitter, Output, inject } from '@angular/core';
import { AdminDashboardService } from '../../../../../Services/admin-dashboard.service';

@Component({
  selector: 'app-admin-navbar',
  imports: [],
  templateUrl: './Admin-navbar.html',
  styleUrl: './Admin-navbar.scss',
})
export class AdminNavbar {
  private adminDashboardService = inject(AdminDashboardService);
  @Output() toggleSidebar = new EventEmitter<void>();

  t(key: string): string {
    return this.adminDashboardService.translate(key);
  }
  unreadCount = this.adminDashboardService.unreadCount;
  currentUser = this.adminDashboardService.currentUser;

  getProfileImage(): string {
    const user = this.currentUser();
    const img = user?.profileImageUrl || user?.image;
    return this.adminDashboardService.getProfileImageUrl(img);
  }

  get isDarkMode() {
    return this.adminDashboardService.isDarkMode();
  }

  get currentLang() {
    return this.adminDashboardService.currentLang();
  }

  toggleDarkMode() {
    this.adminDashboardService.toggleDarkMode();
  }

  setLanguage(lang: string) {
    this.adminDashboardService.setLanguage(lang);
  }

  onToggleSidebar() {
    this.toggleSidebar.emit();
  }
}
