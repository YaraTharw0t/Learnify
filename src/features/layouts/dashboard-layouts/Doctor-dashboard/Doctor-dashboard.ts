import { Component, OnInit, inject, effect, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { DoctorSidebar } from './components/Doctor-sidebar/Doctor-sidebar';
import { DoctorNavbar } from './components/Doctor-navbar/Doctor-navbar';
import { CommonModule } from '@angular/common';
import { DoctorDashboardService } from '../../../Services/doctor-dashboard.service';

@Component({
  selector: 'app-doctor-dashboard',
  imports: [RouterOutlet, DoctorSidebar, DoctorNavbar, CommonModule],
  templateUrl: './Doctor-dashboard.html',
  styleUrl: './Doctor-dashboard.scss',
})
export class DoctorDashboard implements OnInit {
  private service = inject(DoctorDashboardService);
  private platformId = inject(PLATFORM_ID);
  
  isSidebarOpen = false;

  constructor() {
    // Sync direction with language
    effect(() => {
      if (isPlatformBrowser(this.platformId)) {
        const isArabic = this.service.currentLang() === 'ar';
        document.documentElement.dir = isArabic ? 'rtl' : 'ltr';
        document.documentElement.lang = this.service.currentLang();
      }
    });
  }

  ngOnInit() {
    // 1. Fetch fresh profile data immediately to update navbar
    if (isPlatformBrowser(this.platformId)) {
      this.service.getDoctorProfile().subscribe({
        next: (res: any) => {
          const userData = JSON.parse(localStorage.getItem('userData') || '{}');
          const updatedData = { 
            ...userData, 
            fullName: res.fullName || res.data?.fullName,
            email: res.email || res.data?.email,
            role: res.role || res.data?.role,
            image: res.profileImageUrl || res.data?.profileImageUrl || res.image
          };
          localStorage.setItem('userData', JSON.stringify(updatedData));
          this.service.currentUser.set(updatedData);
        },
        error: (err) => console.error('Dashboard failed to fetch doctor profile', err)
      });

      // 2. Apply saved theme
      const isDark = this.service.isDarkMode();
      document.documentElement.classList.toggle('dark-mode', isDark);
      if (isDark) {
        document.body.classList.add('dark-theme');
      }
    }
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar() {
    this.isSidebarOpen = false;
  }
}
