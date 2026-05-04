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
  private service = inject(DoctorDashboardService);
  private messageService = inject(MessageService);

  // Appearance and Language from Service
  isDarkMode = this.service.isDarkMode;
  currentLang = this.service.currentLang;

  // Profile Data
  doctorProfile = signal<any>({
    fullName: 'Ehab Gamal',
    email: 'Doctor@gmail.com',
    role: 'Doctor',
    department: 'BIS',
    userId: '10addd83-37ec-4a98-b0dc-225b418d6859'
  });

  showProfileDetails = signal(false);

  ngOnInit() {
    // Optionally fetch real profile data here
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
