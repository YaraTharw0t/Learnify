import { Component, signal, inject, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { AdminDashboardService } from '../../../../../Services/admin-dashboard.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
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
          
          // لو الأدمن غير إيميله هو شخصياً، نحدث البروفايل محلياً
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
            detail: 'Could not update user email. Please verify the User ID.'
          });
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
