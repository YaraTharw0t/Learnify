import { Component, EventEmitter, inject, Output } from '@angular/core';
import { AuthService } from 'auth';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-admin-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './Admin-sidebar.html',
  styleUrl: './Admin-sidebar.scss',
})
export class AdminSidebar {
  private authService = inject(AuthService);
  private router = inject(Router);
 
   @Output() closeSidebar = new EventEmitter<void>();
 
   onCloseSidebar() {
     this.closeSidebar.emit();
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
