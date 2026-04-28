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

  get unreadCount() {
    return this.adminDashboardService.unreadCount();
  }

  onToggleSidebar() {
    this.toggleSidebar.emit();
  }
}
