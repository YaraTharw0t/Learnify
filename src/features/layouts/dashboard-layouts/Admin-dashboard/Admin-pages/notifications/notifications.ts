import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminDashboardService } from '../../../../../Services/admin-dashboard.service';
import { User, SendNotificationPayload } from '../../../../../interfaces/admin-dashboard';
import { MessageService } from 'primeng/api';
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
    InputIconModule
  ],
  templateUrl: './notifications.html',
  styleUrl: './notifications.scss',
})
export class Notifications implements OnInit {
  private adminService = inject(AdminDashboardService);
  private messageService = inject(MessageService);

  users = signal<User[]>([]);
  isLoadingUsers = signal(false);
  isSending = signal(false);

  notificationForm = new FormGroup({
    user: new FormControl<User | null>(null, [Validators.required]),
    title: new FormControl('', [Validators.required, Validators.minLength(3)]),
    body: new FormControl('', [Validators.required, Validators.minLength(5)])
  });

  ngOnInit() {
    this.loadUsers();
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
