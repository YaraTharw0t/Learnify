import { Component, inject, OnInit, OnDestroy, signal, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../Services/notification.service';
import { DoctorDashboardService } from '../../../Services/doctor-dashboard.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-notification-dropdown',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="notification-wrapper" (click)="$event.stopPropagation()">
      <button class="notification-trigger" (click)="toggleDropdown()" [class.active]="isOpen()" [title]="dashboardService.translate('notifications')">
        <i class="bi bi-bell-fill"></i>
        @if (notificationService.unreadCount() > 0) {
          <span class="badge">{{ notificationService.unreadCount() }}</span>
        }
      </button>

      @if (isOpen()) {
        <div class="notification-dropdown animate-fade-in">
          <div class="dropdown-header">
            <h3>{{ dashboardService.translate('notifications') }}</h3>
            @if (notificationService.unreadCount() > 0) {
              <button class="btn-link" (click)="markAllRead()">{{ dashboardService.translate('mark_all_read') }}</button>
            }
          </div>

          <div class="dropdown-body custom-scrollbar">
            @if (notificationService.notifications().length > 0) {
              @for (notification of notificationService.notifications(); track notification.id) {
                <div class="notification-item" [class.unread]="!notification.isRead" (click)="markAsRead(notification)">
                  <div class="icon-box" [ngClass]="getIconClass(notification.type)">
                    <i [class]="getIcon(notification.type)"></i>
                  </div>
                  <div class="content">
                    <p class="title fw-bold mb-0" style="font-size: 0.85rem;">{{ notification.title }}</p>
                    <p class="message mb-1 text-muted" style="font-size: 0.75rem;">{{ notification.body }}</p>
                    <span class="time">{{ formatTime(notification.createdAt) }}</span>
                  </div>
                  <button class="delete-btn" (click)="deleteNotification($event, notification.id)">
                    <i class="bi bi-x"></i>
                  </button>
                </div>
              }
            } @else {
              <div class="empty-state">
                <i class="bi bi-bell-slash"></i>
                <p>{{ dashboardService.translate('no_notifications') }}</p>
              </div>
            }
          </div>

          <div class="dropdown-footer">
            <button class="btn-view-all" (click)="viewAll()">{{ dashboardService.translate('view_all_notifications') }}</button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .notification-wrapper {
      position: relative;
    }

    .notification-trigger {
      background: none;
      border: none;
      color: var(--text-color, #333);
      font-size: 1.4rem;
      cursor: pointer;
      padding: 8px;
      border-radius: 12px;
      transition: all 0.3s ease;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;

      &:hover {
        background: rgba(var(--primary-rgb, 80, 71, 228), 0.1);
        color: var(--primary-color, #5047E4);
      }

      &.active {
        color: var(--primary-color, #5047E4);
        background: rgba(var(--primary-rgb, 80, 71, 228), 0.1);
      }

      .badge {
        position: absolute;
        top: 4px;
        right: 4px;
        background: #ff4d4d;
        color: white;
        font-size: 0.65rem;
        padding: 2px 6px;
        border-radius: 10px;
        border: 2px solid white;
        font-weight: bold;
      }
    }

    .notification-dropdown {
      position: absolute;
      top: calc(100% + 15px);
      left: 0;
      width: 380px;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 20px;
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.1);
      z-index: 1000;
      overflow: hidden;
      transform-origin: top left;

      @media (max-width: 991px) {
        position: fixed;
        top: 80px;
        left: 10px;
        right: 10px;
        width: calc(100% - 20px);
        transform-origin: top center;
      }
    }

    :host-context(.dark-mode) .notification-dropdown {
      background: rgba(30, 30, 45, 0.95);
      border-color: rgba(255, 255, 255, 0.1);
      box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3);
    }

    .dropdown-header {
      padding: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid rgba(0, 0, 0, 0.05);

      h3 {
        margin: 0;
        font-size: 1.1rem;
        font-weight: 700;
        color: var(--text-color, #333);
      }

      .btn-link {
        background: none;
        border: none;
        color: var(--primary-color, #5047E4);
        font-size: 0.85rem;
        cursor: pointer;
        padding: 0;
        font-weight: 600;

        &:hover {
          text-decoration: underline;
        }
      }
    }

    :host-context(.dark-mode) .dropdown-header {
      border-color: rgba(255, 255, 255, 0.05);
      h3 { color: #fff; }
    }

    .dropdown-body {
      max-height: 400px;
      overflow-y: auto;
    }

    .notification-item {
      padding: 16px 20px;
      display: flex;
      gap: 15px;
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;
      border-bottom: 1px solid rgba(0, 0, 0, 0.02);

      &:hover {
        background: rgba(var(--primary-rgb, 80, 71, 228), 0.05);
        
        .delete-btn {
          opacity: 1;
        }
      }

      &.unread {
        background: rgba(var(--primary-rgb, 80, 71, 228), 0.03);
        
        &::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 3px;
          background: var(--primary-color, #5047E4);
        }
      }

      .icon-box {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.2rem;
        flex-shrink: 0;
      }

      .content {
        flex: 1;
        
        .message {
          margin: 0 0 5px;
          font-size: 0.9rem;
          color: var(--text-color, #444);
          line-height: 1.4;
        }

        .time {
          font-size: 0.75rem;
          color: #888;
        }
      }

      .delete-btn {
        position: absolute;
        top: 15px;
        right: 15px;
        background: none;
        border: none;
        color: #888;
        cursor: pointer;
        opacity: 0;
        transition: all 0.2s ease;
        padding: 5px;
        border-radius: 50%;

        &:hover {
          background: rgba(255, 77, 77, 0.1);
          color: #ff4d4d;
        }
      }
    }

    :host-context(.dark-mode) .notification-item {
      border-color: rgba(255, 255, 255, 0.02);
      .message { color: #ccc; }
      &:hover { background: rgba(255, 255, 255, 0.03); }
    }

    .empty-state {
      padding: 50px 20px;
      text-align: center;
      color: #888;

      i {
        font-size: 3rem;
        margin-bottom: 10px;
        display: block;
        opacity: 0.5;
      }

      p {
        margin: 0;
        font-size: 0.95rem;
      }
    }

    .dropdown-footer {
      padding: 15px;
      text-align: center;
      background: rgba(0, 0, 0, 0.02);

      .btn-view-all {
        background: none;
        border: none;
        color: var(--text-color, #555);
        font-weight: 600;
        font-size: 0.9rem;
        cursor: pointer;

        &:hover {
          color: var(--primary-color, #5047E4);
        }
      }
    }

    :host-context(.dark-mode) .dropdown-footer {
      background: rgba(255, 255, 255, 0.02);
      .btn-view-all { color: #aaa; }
    }

    /* Icon Types */
    .type-announcement { background: rgba(80, 71, 228, 0.1); color: #5047E4; }
    .type-assignment { background: rgba(255, 153, 0, 0.1); color: #ff9900; }
    .type-grade { background: rgba(0, 204, 102, 0.1); color: #00cc66; }
    .type-alert { background: rgba(255, 77, 77, 0.1); color: #ff4d4d; }

    .animate-fade-in {
      animation: fadeIn 0.25s cubic-bezier(0, 0, 0.2, 1);
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.95) translateY(-10px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }

    .custom-scrollbar::-webkit-scrollbar {
      width: 4px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: transparent;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(0, 0, 0, 0.1);
      border-radius: 10px;
    }
    :host-context(.dark-mode) .custom-scrollbar::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.1);
    }
  `]
})
export class NotificationDropdownComponent {
  public notificationService = inject(NotificationService);
  public dashboardService = inject(DoctorDashboardService);
  private router = inject(Router);
  private elementRef = inject(ElementRef);

  isOpen = signal(false);

  toggleDropdown() {
    this.isOpen.update((v: boolean) => !v);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen.set(false);
    }
  }

  markAsRead(notification: any) {
    if (!notification.isRead) {
      this.notificationService.markAsRead(notification.id).subscribe();
    }
    // Optionally navigate based on type
    if (notification.link) {
      this.router.navigateByUrl(notification.link);
      this.isOpen.set(false);
    }
  }

  markAllRead() {
    this.notificationService.markAllAsRead().subscribe();
  }

  deleteNotification(event: MouseEvent, id: string) {
    event.stopPropagation();
    this.notificationService.deleteNotification(id).subscribe();
  }

  viewAll() {
    this.router.navigate(['/notifications']);
    this.isOpen.set(false);
  }

  getIcon(type: string): string {
    switch (type?.toLowerCase()) {
      case 'announcement': return 'bi bi-megaphone-fill';
      case 'assignment': return 'bi bi-journal-text';
      case 'grade': return 'bi bi-patch-check-fill';
      case 'alert': return 'bi bi-exclamation-triangle-fill';
      default: return 'bi bi-bell-fill';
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
    
    const now = new Date();
    const then = new Date(rawDate);
    const diff = now.getTime() - then.getTime();
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return then.toLocaleDateString();
  }
}
