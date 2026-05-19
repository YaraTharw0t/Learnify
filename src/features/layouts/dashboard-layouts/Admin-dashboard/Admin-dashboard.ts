import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AdminSidebar } from './components/Admin-sidebar/Admin-sidebar';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AdminNavbar } from './components/Admin-navbar/Admin-navbar';
import { AdminDashboardService } from '../../../Services/admin-dashboard.service';

@Component({
  selector: 'app-admin-dashboard',
  imports: [AdminSidebar, AdminNavbar, RouterOutlet, CommonModule],
  templateUrl: './Admin-dashboard.html',
  styleUrl: './Admin-dashboard.scss',
})
export class AdminDashboard implements OnInit {
  private adminService = inject(AdminDashboardService);
  private platformId = inject(PLATFORM_ID);
  isSidebarOpen = false;

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.adminService.getAdminProfile().subscribe({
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
          this.adminService.currentUser.set(updatedData);
        },
        error: (err) => console.error('Admin dashboard failed to fetch profile', err)
      });
    }
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar() {
    this.isSidebarOpen = false;
  }
}
