import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
// Refreshed dashboard imports to resolve template errors
import { WelcomeBanner } from "./welcome-banner/welcome-banner";
import { StatsCard } from "./stats-card/stats-card";
import { ActiveCurriculum } from "./active-curriculum/active-curriculum";
import { GradingQueue } from "./grading-queue/grading-queue";
import { RecentMessages } from "./recent-messages/recent-messages";
import { DoctorDashboardService } from '../../../../../Services/doctor-dashboard.service';
import { CommonModule } from '@angular/common';
import { DoctorDashboardStats } from '../../../../../interfaces/doctor-dashboard';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    WelcomeBanner, 
    StatsCard, 
    ActiveCurriculum, 
    GradingQueue, 
    RecentMessages,
    CommonModule
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  private doctorService = inject(DoctorDashboardService);
  private platformId = inject(PLATFORM_ID);
  dashboardStats = signal<DoctorDashboardStats | null>(null);
  isLoading = signal(true);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchDashboardData();
    }
  }

  fetchDashboardData() {
    this.isLoading.set(true);
    this.doctorService.getDoctorCourses().subscribe({
      next: (res: any) => {
        this.dashboardStats.set(res.data || res);
        this.isLoading.set(false);
      },
      error: (err: any) => {
        console.error('Error fetching doctor dashboard:', err);
        this.isLoading.set(false);
      }
    });
  }
}
