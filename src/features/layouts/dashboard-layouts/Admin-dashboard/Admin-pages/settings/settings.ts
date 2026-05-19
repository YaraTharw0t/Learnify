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
  public adminDashboardService = inject(AdminDashboardService);

  constructor() {}

  // Profile Data
  adminProfile = signal<any>({
    fullName: '',
    email: '',
    role: '',
    userId: '',
    image: ''
  });

  isEditing = signal(false);
  isSubmitting = signal(false);
  selectedFile = signal<File | null>(null);
  selectedFilePreview = signal<string | null>(null);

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
    this.fetchProfile();
    this.loadUsers();
  }

  fetchProfile() {
    // 1. Fallback initial load from localStorage
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    if (userData.userId) {
      this.adminProfile.set({
        fullName: userData.fullName || 'Admin',
        email: userData.email || '',
        role: userData.role || 'Admin',
        userId: userData.userId,
        image: userData.image || ''
      });
    }

    // 2. Fetch fresh data from API
    this.adminDashboardService.getAdminProfile().subscribe({
      next: (res: any) => {
        // Handle API response structure (direct object as seen in swagger)
        this.adminProfile.set({
          fullName: res.fullName || res.data?.fullName || 'Admin',
          email: res.email || res.data?.email || '',
          role: res.role || res.data?.role || 'Admin',
          userId: res.id || res.data?.id || userData.userId,
          image: res.profileImageUrl || res.data?.profileImageUrl || res.image || userData.image || ''
        });
        
        // Sync back to localStorage for other components
        const updatedData = { ...userData, ...this.adminProfile() };
        localStorage.setItem('userData', JSON.stringify(updatedData));
        this.adminDashboardService.currentUser.set(updatedData);
      },
      error: (err) => console.error('Failed to fetch admin profile from API', err)
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile.set(file);
      const reader = new FileReader();
      reader.onload = (e: any) => this.selectedFilePreview.set(e.target.result);
      reader.readAsDataURL(file);
    }
  }

  toggleEdit() {
    this.isEditing.update(v => !v);
    if (!this.isEditing()) {
      this.selectedFile.set(null);
      this.selectedFilePreview.set(null);
    }
  }

  updateProfile() {
    this.isSubmitting.set(true);
    const formData = new FormData();
    formData.append('FullName', this.adminProfile().fullName);
    
    if (this.selectedFile()) {
      formData.append('Image', this.selectedFile()!, this.selectedFile()!.name);
    }

    this.adminDashboardService.updateAdminProfile(formData).subscribe({
      next: (res: any) => {
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Profile updated successfully' });
        this.isEditing.set(false);
        this.isSubmitting.set(false);
        
        // Update local storage and signal for Navbar sync
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        userData.fullName = this.adminProfile().fullName;
        
        // Handle image update from response
        const newImage = res.profileImageUrl || res.data?.profileImageUrl || res.image || res.data?.image;
        if (newImage) userData.image = newImage;
        
        localStorage.setItem('userData', JSON.stringify(userData));
        this.adminDashboardService.currentUser.set(userData);
      },
      error: (err: any) => {
        console.error('Update failed', err);
        this.messageService.add({ 
          severity: 'error', 
          summary: 'Error', 
          detail: err.status === 500 ? 'Server Error (500) - Backend pending fix' : 'Update failed' 
        });
        this.isSubmitting.set(false);
      }
    });
  }

  loadUsers() {
    this.isLoadingUsers.set(true);
    // Fetch all users using the existing service method.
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
