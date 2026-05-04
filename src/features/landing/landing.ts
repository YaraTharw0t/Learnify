import { Component, inject, OnInit, signal, HostListener, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from 'auth';
import { LoadingService } from '../../shared/services/loading.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './landing.html',
  styleUrl: './landing.scss',
})
export class Landing implements OnInit {
  private authService = inject(AuthService);
  private loadingService = inject(LoadingService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  
  isLoggedIn = signal(false);
  isSticky = signal(false);
  userRole = signal<string | null>(null);

  ngOnInit() {
    this.authService.isLoggedIn$.subscribe((status: boolean) => {
      this.isLoggedIn.set(status);
      if (status) {
        this.detectUserRole();
      }
    });
  }

  detectUserRole() {
    if (isPlatformBrowser(this.platformId)) {
      const roles = localStorage.getItem('roles') || sessionStorage.getItem('roles');
      if (roles) {
        try {
          const parsed = JSON.parse(roles);
          this.userRole.set(Array.isArray(parsed) ? parsed[0] : parsed);
        } catch {
          this.userRole.set(roles);
        }
      }
    }
  }

  getDashboardLabel(): string {
    const role = this.userRole();
    if (role === 'Student') return 'Continue Learning';
    if (role === 'Doctor') return 'Doctor Dashboard';
    if (role === 'Admin') return 'Admin Panel';
    return 'Go to Dashboard';
  }

  navigateToDashboard() {
    const role = this.userRole();
    let path = '/home'; // Default for Student
    
    if (role === 'Doctor') path = '/Doctor-dashboard';
    if (role === 'Admin' || role === 'SuperAdmin') path = '/Admin-dashboard';
    
    this.loadingService.show('full-screen');
    setTimeout(() => {
      this.router.navigate([path]);
    }, 150);
  }

  navigateTo(path: string) {
    this.loadingService.show('full-screen');
    setTimeout(() => {
      this.router.navigate([path]);
    }, 50);
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    if (isPlatformBrowser(this.platformId)) {
      const scrollOffset = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
      this.isSticky.set(scrollOffset > 50);
    }
  }
} 
