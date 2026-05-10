import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DoctorDashboardService } from '../../../../../Services/doctor-dashboard.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notifications.html',
  styleUrl: './notifications.scss',
})
export class Notifications implements OnInit {
  private service = inject(DoctorDashboardService);
  private platformId = inject(PLATFORM_ID);

  notifications = signal<any[]>([]);
  isLoading = signal<boolean>(false);
  
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchNotifications();
    }
  }

  fetchNotifications() {
    this.isLoading.set(true);
    this.service.getNotifications(this.currentPage, this.pageSize).subscribe({
      next: (res: any) => {
        const data = res.data || res;
        
        // Handle both cases: { items: [] } or []
        const rawList = Array.isArray(data) ? data : (data.items || []);
        const list = rawList.map((n: any) => {
          let rawDate = n.createdAt;
          if (rawDate && typeof rawDate === 'string' && !rawDate.endsWith('Z') && !rawDate.includes('+')) {
            rawDate = rawDate.replace(' ', 'T') + 'Z';
          }
          return { ...n, createdAt: rawDate };
        });
        
        this.notifications.set(list);
        this.totalItems = data.totalCount || list.length || 0;
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching doctor notifications:', err);
        this.isLoading.set(false);
      }
    });
  }

  markAsRead(notificationId: string) {
    console.log('Marking notification as read:', notificationId);
    this.service.markNotificationRead(notificationId).subscribe({
      next: (res) => {
        console.log('Mark as read success:', res);
        this.notifications.update(list => 
          list.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
        );
      },
      error: (err) => console.error('Error marking as read:', err)
    });
  }

  markAllAsRead() {
    this.service.markAllNotificationsRead().subscribe({
      next: () => {
        this.notifications.update(list => 
          list.map(n => ({ ...n, isRead: true }))
        );
      }
    });
  }

  deleteNotification(notificationId: string) {
    this.service.deleteNotification(notificationId).subscribe({
      next: () => {
        this.notifications.update(list => list.filter(n => n.id !== notificationId));
      }
    });
  }

  getSeverityClass(type: string): string {
    switch (type?.toLowerCase()) {
      case 'urgent': return 'urgent';
      case 'announcement': return 'info';
      case 'system': return 'system';
      default: return 'default';
    }
  }

  getIcon(type: string): string {
    switch (type?.toLowerCase()) {
      case 'urgent': return 'bi-exclamation-triangle-fill';
      case 'announcement': return 'bi-megaphone-fill';
      case 'system': return 'bi-cpu-fill';
      default: return 'bi-bell-fill';
    }
  }
}
