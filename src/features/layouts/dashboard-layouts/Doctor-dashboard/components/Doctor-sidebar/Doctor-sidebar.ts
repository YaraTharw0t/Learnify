import { Component, EventEmitter, inject, Output } from '@angular/core';
import { AuthService } from 'auth';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { DoctorDashboardService } from '../../../../../Services/doctor-dashboard.service';

@Component({
  selector: 'app-doctor-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './Doctor-sidebar.html',
  styleUrl: './Doctor-sidebar.scss',
})
export class DoctorSidebar {
  private authService = inject(AuthService);
  private router = inject(Router);
  private service = inject(DoctorDashboardService);
 
   @Output() closeSidebar = new EventEmitter<void>();
 
   onCloseSidebar() {
     this.closeSidebar.emit();
   }

   t(key: string): string {
     return this.service.translate(key);
   }

  logout() {
    const token = localStorage.getItem('usertoken') || sessionStorage.getItem('usertoken');
    const refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken');

    if (token) {
      this.authService.Logout({ token, refreshToken: refreshToken || '' }).subscribe({
        next: () => {
          this.router.navigate(['/login']);
        },
        error: () => {
          this.forceLogout();
        }
      });
    } else {
      this.forceLogout();
    }
  }

  private forceLogout() {
    localStorage.clear();
    sessionStorage.clear();
    this.authService.updateLoginStatus(false);
    this.router.navigate(['/login']);
  }
}
