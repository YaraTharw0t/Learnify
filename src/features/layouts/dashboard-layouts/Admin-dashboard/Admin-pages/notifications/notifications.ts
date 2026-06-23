import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminDashboardService } from '../../../../../Services/admin-dashboard.service';
import { User, SendNotificationPayload } from '../../../../../interfaces/admin-dashboard';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    SelectModule, 
    InputTextModule, 
    TextareaModule, 
    ButtonModule,
    IconFieldModule,
    InputIconModule,
    ConfirmDialogModule
  ],
  providers: [ConfirmationService],
  templateUrl: './notifications.html',
  styleUrl: './notifications.scss',
})
export class Notifications implements OnInit {
  private adminService = inject(AdminDashboardService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  t(key: string): string {
    return this.adminService.translate(key);
  }

  users = signal<User[]>([]);
  receivedNotifications = signal<any[]>([]);
  isLoadingUsers = signal(false);
  isLoadingNotifications = signal(false);
  isSending = signal(false);
  activeTab = signal<'SEND' | 'INBOX'>('SEND');

  notificationForm = new FormGroup({
    user: new FormControl<User | null>(null, [Validators.required]),
    title: new FormControl('', [Validators.required, Validators.minLength(3)]),
    body: new FormControl('', [Validators.required, Validators.minLength(5)])
  });

  ngOnInit() {
    this.loadUsers();
    this.loadNotifications();
  }

  setTab(tab: 'SEND' | 'INBOX') {
    this.activeTab.set(tab);
    if (tab === 'INBOX') {
      this.loadNotifications();
    }
  }

  loadNotifications() {
    this.isLoadingNotifications.set(true);
    this.adminService.getNotifications(1, 20).subscribe({
      next: (res) => {
        const items = (res.data?.items || []).map((n: any) => {
          let rawDate = n.createdAt;
          if (rawDate && typeof rawDate === 'string' && !rawDate.endsWith('Z') && !rawDate.includes('+')) {
            rawDate = rawDate.replace(' ', 'T') + 'Z';
          }
          return { ...n, createdAt: rawDate };
        });
        this.receivedNotifications.set(items);
        this.isLoadingNotifications.set(false);
      },
      error: (err) => {
        console.error('Failed to load notifications', err);
        this.isLoadingNotifications.set(false);
      }
    });
  }

  markAsRead(notificationId: string) {
    this.adminService.markNotificationRead(notificationId).subscribe({
      next: () => {
        this.receivedNotifications.update(list => 
          list.map(n => n.notificationId === notificationId ? { ...n, isRead: true } : n)
        );
        this.messageService.add({ severity: 'success', summary: 'Read', detail: 'Notification marked as read' });
      }
    });
  }

  markAllAsRead() {
    this.adminService.markAllNotificationsRead().subscribe({
      next: () => {
        this.receivedNotifications.update(list => list.map(n => ({ ...n, isRead: true })));
        this.messageService.add({ severity: 'success', summary: 'Read All', detail: 'All notifications marked as read' });
      }
    });
  }

  deleteReceivedNotification(notificationId: string) {
    this.confirmationService.confirm({
      message: 'Are you sure you want to delete this notification?',
      header: 'Delete Confirmation',
      icon: 'bi bi-exclamation-triangle-fill',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.adminService.deleteNotification(notificationId).subscribe({
          next: () => {
            this.receivedNotifications.update(list => list.filter(n => n.notificationId !== notificationId));
            this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Notification deleted' });
          }
        });
      }
    });
  }

  loadUsers() {
    this.isLoadingUsers.set(true);
    // Fetching first 100 users for the selection list
    this.adminService.getAllUsers(1, 100).subscribe({
      next: (res) => {
        this.users.set(res.data?.items || []);
        this.isLoadingUsers.set(false);
      },
      error: (err) => {
        console.error('Failed to load users', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load users list' });
        this.isLoadingUsers.set(false);
      }
    });
  }

  onSubmit() {
    if (this.notificationForm.invalid || this.isSending()) return;

    this.isSending.set(true);
    const formValue = this.notificationForm.value;
    
    const payload: SendNotificationPayload = {
      userId: formValue.user?.userId || '',
      title: formValue.title || '',
      body: formValue.body || ''
    };

    this.adminService.sendNotification(payload).subscribe({
      next: () => {
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Sent', 
          detail: 'Notification sent successfully to ' + formValue.user?.fullName 
        });
        this.notificationForm.reset();
        this.isSending.set(false);
      },
      error: (err) => {
        this.messageService.add({ 
          severity: 'error', 
          summary: 'Failed', 
          detail: err.error?.message || 'Failed to send notification' 
        });
        this.isSending.set(false);
      }
    });
  }
}
