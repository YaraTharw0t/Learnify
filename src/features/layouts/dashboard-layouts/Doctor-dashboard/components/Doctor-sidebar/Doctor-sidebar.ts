import { Component, inject } from '@angular/core';
import { AuthService } from 'auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-doctor-sidebar',
  imports: [],
  templateUrl: './Doctor-sidebar.html',
  styleUrl: './Doctor-sidebar.scss',
})
export class DoctorSidebar {
  private authService = inject(AuthService);
  private router = inject(Router);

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
