import { Component, signal, inject, effect, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { SelectModule } from 'primeng/select';
import { AdminDashboardService } from '../../../../../Services/admin-dashboard.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, SelectModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings implements OnInit {
  private messageService = inject(MessageService);
  private adminDashboardService = inject(AdminDashboardService);

  constructor() {}

  // Profile Data (Mock for now)
  adminProfile = signal({
    fullName: 'Omar Alfarouk',
    email: 'superadmin@university.com',
    role: 'Super Admin',
    joinedDate: '2026-04-14',
    userId: '6155E96C'
  });

  // التحقق من الثيم المحفوظ في المتصفح عند البداية
  isDarkMode = this.adminDashboardService.isDarkMode;
  // التحقق من اللغة المحفوظة في المتصفح عند البداية
  currentLang = this.adminDashboardService.currentLang;
  newEmail = signal('');
  targetUserId = signal('');
  showProfileDetails = signal(false);

  users = signal<any[]>([]);
  isLoadingUsers = signal(false);

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.isLoadingUsers.set(true);
    // Fetch all users using the existing service method.
    // Assuming page 1, pageSize 1000 to get a large enough list.
    this.adminDashboardService.getAllUsers(1, 1000, undefined, true).subscribe({
      next: (res: any) => {
        const data = res.data?.items || res.data || [];
        this.users.set(data.map((u: any) => ({
          label: `${u.fullName || u.firstName + ' ' + u.lastName} (${u.roles?.join(', ') || 'User'})`,
          value: u.id || u.userId
        })));
        this.isLoadingUsers.set(false);
      },
      error: (err: any) => {
        console.error('Failed to load users:', err);
        this.isLoadingUsers.set(false);
      }
    });
  }

  toggleDarkMode() {
    this.adminDashboardService.toggleDarkMode();

    this.messageService.add({
      severity: 'info',
      summary: 'Theme Updated',
      detail: `Switched to ${this.isDarkMode() ? 'Dark' : 'Light'} Mode`
    });
  }

  changeLanguage(lang: string) {
    this.adminDashboardService.setLanguage(lang);
    this.messageService.add({
      severity: 'success',
      summary: 'Language Changed',
      detail: `Language set to ${lang}`
    });
  }

  updateEmail() {
    if (this.newEmail() && this.targetUserId()) {
      this.adminDashboardService.updateUserEmail(this.targetUserId(), this.newEmail()).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Email Updated',
            detail: 'User email has been updated successfully'
          });
          
          if (this.targetUserId() === this.adminProfile().userId) {
            this.adminProfile.update(p => ({ ...p, email: this.newEmail() }));
          }
          
          this.newEmail.set('');
          this.targetUserId.set('');
        },
        error: (err) => {
          console.error('Error updating email:', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Update Failed',
            detail: 'Could not update user email.'
          });
        }
      });
    }
  }

  // --- Change Role Logic ---
  roleTargetUserId = signal('');
  selectedNewRole = signal('');
  isUpdatingRole = signal(false);
  availableRoles = [
    { label: 'Student', value: 'Student' },
    { label: 'Doctor', value: 'Doctor' },
    { label: 'Admin', value: 'Admin' }
  ];

  updateUserRole() {
    if (this.roleTargetUserId() && this.selectedNewRole()) {
      this.isUpdatingRole.set(true);
      this.adminDashboardService.changeUserRole(this.roleTargetUserId(), this.selectedNewRole()).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Role Updated',
            detail: 'User role has been updated successfully'
          });
          this.roleTargetUserId.set('');
          this.selectedNewRole.set('');
          this.isUpdatingRole.set(false);
          this.loadUsers(); // Refresh list to show new roles
        },
        error: (err) => {
          console.error('Error updating role:', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Update Failed',
            detail: 'Only SuperAdmins can change user roles.'
          });
          this.isUpdatingRole.set(false);
        }
      });
    }
  }

  toggleProfile() {
    this.showProfileDetails.update(v => !v);
  }

  // اختصار لوظيفة الترجمة لاستخدامها في الـ HTML
  t(key: string): string {
    return this.adminDashboardService.translate(key);
  }
}
