import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../../Services/notification.service';
import { DoctorDashboardService } from '../../../../Services/doctor-dashboard.service';
import { Router, RouterLink } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, RouterLink, ConfirmDialogModule],
  providers: [ConfirmationService],
  template: `
    <div class="notifications-page">
      <div class="container py-5">
        <div class="header-section mb-5 animate-slide-up">
          <div class="title-box">
            <h1><i class="bi bi-bell-fill me-3 text-primary"></i> {{ dashboardService.translate('notifications') }}</h1>
            <p class="text-muted">Stay updated with your latest activities and course alerts.</p>
          </div>
          <div class="actions">
            @if (notificationService.unreadCount() > 0) {
              <button class="btn btn-outline-primary" (click)="markAllRead()">
                <i class="bi bi-check-all me-2"></i> {{ dashboardService.translate('mark_all_read') }}
              </button>
            }
          </div>
        </div>

        <div class="notifications-list animate-slide-up" style="animation-delay: 0.1s;">
          @if (notificationService.isLoading() && notificationService.notifications().length === 0) {
            <div class="loading-state py-5 text-center">
              <div class="spinner-border text-primary" role="status"></div>
              <p class="mt-3 text-muted">Loading your notifications...</p>
            </div>
          } @else if (notificationService.notifications().length > 0) {
            @for (notification of notificationService.notifications(); track notification.id) {
              <div class="notification-card" [class.unread]="!notification.isRead">
                <div class="card-content">
                  <div class="icon-wrapper" [ngClass]="getIconClass(notification.type)">
                    <i [class]="getIcon(notification.type)"></i>
                  </div>
                  <div class="text-content">
                    <div class="d-flex justify-content-between align-items-start">
                      <h3 class="message">{{ notification.title }}</h3>
                      <div class="d-flex flex-column align-items-end gap-2">
                        <span class="time">{{ formatTime(notification.createdAt) }}</span>
                        <button class="delete-btn-static" (click)="deleteNotification(notification.id)">
                          <i class="bi bi-trash"></i>
                        </button>
                      </div>
                    </div>
                    <p class="description">{{ notification.body }}</p>
                    
                    <div class="card-footer mt-3">
                      @if (!notification.isRead) {
                        <button class="btn-mark-read" (click)="markAsRead(notification.id)">
                          <i class="bi bi-check-circle"></i> Mark as read
                        </button>
                      }
                      @if (notification.link) {
                        <button class="btn btn-sm btn-primary px-4 rounded-pill" style="height: 36px; font-weight: 600;" (click)="navigateTo(notification.link)">
                          View Details
                        </button>
                      }
                    </div>
                  </div>
                </div>
              </div>
            }
            
            <div class="pagination-trigger text-center mt-4">
               <!-- Infinite scroll could go here -->
               <p class="text-muted small">That's all your notifications for now.</p>
            </div>
          } @else {
            <div class="empty-state text-center py-5">
              <div class="empty-icon-box">
                <i class="bi bi-bell-slash"></i>
              </div>
              <h2>All caught up!</h2>
              <p class="text-muted">{{ dashboardService.translate('no_notifications') }}</p>
              <button class="btn btn-primary mt-4 px-4 py-2 rounded-pill" routerLink="/home">Back to Home</button>
            </div>
          }
        </div>
      </div>
    </div>
    <p-confirmDialog></p-confirmDialog>
  `,
  styles: [`
    .notifications-page {
      min-height: 80vh;
      background: #f8fafc;
      transition: all 0.3s ease;
    }

    :host-context(.dark-mode) .notifications-page {
      background: #0f172a;
    }

    .header-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 20px;

      h1 {
        font-weight: 800;
        font-size: 2.5rem;
        margin-bottom: 5px;
        color: #1e293b;
      }
    }

    :host-context(.dark-mode) .header-section h1 { color: #f1f5f9; }

    .notification-card {
      background: white;
      border-radius: 24px;
      padding: 24px;
      margin-bottom: 20px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
      border: 1px solid rgba(241, 245, 249, 1);
      position: relative;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        
        .delete-btn { opacity: 1; }
      }

      &.unread {
        border-left: 6px solid var(--primary-color, #5047E4);
        background: #fdfdff;
      }
    }

    :host-context(.dark-mode) .notification-card {
      background: #1e293b;
      border-color: rgba(255, 255, 255, 0.05);
      
      &.unread { background: rgba(80, 71, 228, 0.05); }
    }

    .card-content {
      display: flex;
      gap: 24px;
    }

    .icon-wrapper {
      width: 60px;
      height: 60px;
      border-radius: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.8rem;
      flex-shrink: 0;
    }

    .text-content {
      flex: 1;
      
      .message {
        font-size: 1.2rem;
        font-weight: 700;
        margin-bottom: 8px;
        color: #1e293b;
      }

      .description {
        color: #64748b;
        margin-bottom: 0;
        font-size: 1rem;
        line-height: 1.6;
      }

      .time {
        font-size: 0.85rem;
        color: #94a3b8;
        font-weight: 500;
      }
    }

    :host-context(.dark-mode) .text-content {
      .message { color: #f1f5f9; }
      .description { color: #94a3b8; }
    }

    .card-footer {
      display: flex;
      align-items: center;
      gap: 12px;

      .btn-mark-read {
        background: rgba(80, 71, 228, 0.08);
        color: var(--primary-color, #5047E4);
        border: none;
        padding: 6px 16px;
        border-radius: 50px;
        font-size: 0.85rem;
        font-weight: 600;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        gap: 6px;

        &:hover {
          background: var(--primary-color, #5047E4);
          color: white;
          transform: translateY(-2px);
        }

        i { font-size: 1rem; }
      }
    }

    :host-context(.dark-mode) .btn-mark-read {
      background: rgba(80, 71, 228, 0.2);
    }
    .delete-btn-static {
      background: rgba(239, 68, 68, 0.08);
      color: #ef4444;
      border: none;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      cursor: pointer;

      &:hover {
        background: #ef4444;
        color: white;
        transform: scale(1.1);
      }
    }

    :host-context(.dark-mode) .delete-btn {
      background: rgba(239, 68, 68, 0.1);
    }

    /* Icon Types */
    .type-announcement { background: #e0e7ff; color: #4338ca; }
    .type-assignment { background: #ffedd5; color: #c2410c; }
    .type-grade { background: #dcfce7; color: #15803d; }
    .type-alert { background: #fee2e2; color: #b91c1c; }

    .empty-icon-box {
      width: 120px;
      height: 120px;
      background: #f1f5f9;
      border-radius: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 30px;
      font-size: 4rem;
      color: #cbd5e1;
    }

    :host-context(.dark-mode) .empty-icon-box {
      background: #334155;
      color: #475569;
    }

    .animate-slide-up {
      animation: slideUp 0.6s cubic-bezier(0, 0, 0.2, 1);
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(30px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class NotificationsComponent implements OnInit {
  public notificationService = inject(NotificationService);
  public dashboardService = inject(DoctorDashboardService);
  private router = inject(Router);
  private confirmationService = inject(ConfirmationService);

  ngOnInit() {
    this.notificationService.getNotifications().subscribe();
  }

  markAsRead(id: string) {
    this.notificationService.markAsRead(id).subscribe();
  }

  markAllRead() {
    this.notificationService.markAllAsRead().subscribe();
  }

  deleteNotification(id: string) {
    this.confirmationService.confirm({
      message: 'Are you sure you want to delete this notification?',
      header: 'Delete Confirmation',
      icon: 'bi bi-exclamation-triangle-fill',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.notificationService.deleteNotification(id).subscribe();
      }
    });
  }

  navigateTo(link: string) {
    this.router.navigateByUrl(link);
  }

  getIcon(type: string): string {
    switch (type?.toLowerCase()) {
      case 'announcement': return 'bi bi-megaphone';
      case 'assignment': return 'bi bi-journal-text';
      case 'grade': return 'bi bi-patch-check';
      case 'alert': return 'bi bi-exclamation-triangle';
      default: return 'bi bi-bell';
    }
  }

  getIconClass(type: string): string {
    return `type-${type?.toLowerCase() || 'default'}`;
  }

  formatTime(date: any): string {
    if (!date) return '';
    
    let rawDate = date;
    // Normalize UTC strings if missing indicator (like in messages)
    if (rawDate && typeof rawDate === 'string' && !rawDate.endsWith('Z') && !rawDate.includes('+')) {
      rawDate = rawDate.replace(' ', 'T') + 'Z';
    }
    
    // Using a more readable format for the full page
    return new Date(rawDate).toLocaleString([], { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }
}
