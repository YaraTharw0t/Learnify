import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DoctorDashboardService } from '../../../../../../Services/doctor-dashboard.service';
import { DoctorDashboardStats } from '../../../../../../interfaces/doctor-dashboard';

@Component({
  selector: 'app-welcome-banner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './welcome-banner.html',
  styleUrl: './welcome-banner.scss',
})
export class WelcomeBanner {
  @Input() stats: DoctorDashboardStats | null = null;
  public service: DoctorDashboardService = inject(DoctorDashboardService);
  
  today = new Date();
  
  get doctorName(): string {
    const user = this.service.currentUser();
    return user?.fullName || user?.name || 'Instructor';
  }

  get greeting(): string {
    const hour = this.today.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  }
}
