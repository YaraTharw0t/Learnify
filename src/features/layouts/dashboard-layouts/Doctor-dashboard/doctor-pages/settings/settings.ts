import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DoctorDashboardService } from '../../../../../Services/doctor-dashboard.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings implements OnInit {
  public service = inject(DoctorDashboardService);
  private messageService = inject(MessageService);

  // Appearance and Language from Service
  isDarkMode = this.service.isDarkMode;
  currentLang = this.service.currentLang;

  // Profile Data
  doctorProfile = signal<any>({
    fullName: '',
    email: '',
    phoneNumber: '',
    role: '',
    department: '',
    userId: '',
    image: ''
  });

  isEditing = signal(false);
  isSubmitting = signal(false);
  selectedFile = signal<File | null>(null);
  selectedFilePreview = signal<string | null>(null);

  showProfileDetails = signal(false);

  ngOnInit() {
    this.fetchProfile();
  }

  fetchProfile() {
    // 1. Fallback initial load from localStorage
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    if (userData.userId) {
      this.doctorProfile.set({
        fullName: userData.fullName || 'Doctor',
        email: userData.email || '',
        role: userData.role || 'Doctor',
        department: userData.department || 'BIS',
        userId: userData.userId,
        image: userData.image || ''
      });
    }

    // 2. Fresh fetch from API
    this.service.getDoctorProfile().subscribe({
      next: (res: any) => {
        // Handle API structure (direct object)
        this.doctorProfile.set({
          fullName: res.fullName || res.data?.fullName || 'Doctor',
          email: res.email || res.data?.email || '',
          phoneNumber: res.phoneNumber || res.data?.phoneNumber || '',
          role: res.role || res.data?.role || 'Doctor',
          department: res.department || res.data?.department || 'N/A',
          userId: res.id || res.data?.id || userData.userId,
          image: res.profileImageUrl || res.data?.profileImageUrl || res.image || userData.image || ''
        });

        // Sync back to localStorage for Navbar etc.
        const updatedData = { ...userData, ...this.doctorProfile() };
        localStorage.setItem('userData', JSON.stringify(updatedData));
        this.service.currentUser.set(updatedData);
      },
      error: (err) => console.error('Failed to fetch doctor profile from API', err)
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
    formData.append('fullName', this.doctorProfile().fullName);
    formData.append('phoneNumber', this.doctorProfile().phoneNumber || '');
    
    if (this.selectedFile()) {
      formData.append('profileImage', this.selectedFile()!, this.selectedFile()!.name);
    }

    this.service.updateDoctorProfile(formData).subscribe({
      next: (res) => {
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Profile updated successfully' });
        this.isEditing.set(false);
        this.isSubmitting.set(false);
        // Update local storage and signal for Navbar sync
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        userData.fullName = this.doctorProfile().fullName;
        userData.phoneNumber = this.doctorProfile().phoneNumber;
        
        // Handle image update from response
        const newImage = res.profileImageUrl || res.data?.profileImageUrl || res.image || res.data?.image;
        if (newImage) userData.image = newImage;
        
        localStorage.setItem('userData', JSON.stringify(userData));
        this.service.currentUser.set(userData);
      },
      error: (err) => {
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

  toggleDarkMode() {
    this.service.toggleDarkMode();
    this.messageService.add({
      severity: 'info',
      summary: 'Theme Updated',
      detail: `Switched to ${this.isDarkMode() ? 'Dark' : 'Light'} Mode`
    });
  }

  changeLanguage(lang: string) {
    this.service.setLanguage(lang);
    this.messageService.add({
      severity: 'success',
      summary: 'Language Changed',
      detail: `Language set to ${lang}`
    });
  }

  toggleProfile() {
    this.showProfileDetails.update(v => !v);
  }

  t(key: string): string {
    return this.service.translate(key);
  }
}
