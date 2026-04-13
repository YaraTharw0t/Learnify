import { Component, OnInit, inject, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';
import { AdminCourseCatalogsService } from '../../../../../../Services/admin-course-catalogs.service';
import { User } from '../../../../../../interfaces/admin-dashboard';
import { AdminCourseCatalogs } from '../../../../../../interfaces/admin-course-catalogs';

@Component({
  selector: 'app-stats-card',
  imports: [],
  templateUrl: './stats-card.html',
  styleUrl: './stats-card.scss',
})
export class StatsCard implements OnInit {
  // حالة المكون الداخلي للتحكم في ظهوره
  state = signal<'loading' | 'empty' | 'default' | 'warning'>('loading');

  totalStudents = signal<number>(0);
  newStudentsCount = signal<number>(0);
  totalDoctors = signal<number>(0);
  systemAttendanceAverage = signal<number>(0);

  private platformId = inject(PLATFORM_ID);
  private adminService = inject(AdminDashboardService);
  private coursesService = inject(AdminCourseCatalogsService);
  totalActiveCourses = signal<number>(0);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchStatistics();
    }
  }

  fetchStatistics() {
    import('rxjs').then(({ forkJoin }) => {
      forkJoin({
        reportingRes: this.adminService.getAdminReporting(),
        usersRes: this.adminService.getAllUsers(1, 10000) // Keep for manual "New this month" calculation
      }).subscribe({
        next: ({ reportingRes, usersRes }) => {
          const stats = reportingRes.data;

          // --- 1. Set values from Reporting API ---
          this.totalStudents.set(stats.totalStudents);
          this.totalDoctors.set(stats.totalDoctors);
          this.totalActiveCourses.set(stats.totalCourses);
          this.systemAttendanceAverage.set(stats.systemAttendanceAverage);

          // --- 2. Calculate "New this month" from Users API ---
          const allUsers = usersRes.data.items || [];
          const students = allUsers.filter((user: User) => user.roles.includes('Student'));

          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

          const newStudents = students.filter((user: User) => {
            const joinedDate = new Date(user.createdAt);
            return joinedDate >= thirtyDaysAgo;
          }).length;

          this.newStudentsCount.set(newStudents);

          // --- 3. Set State ---
          if (!stats || (stats.totalStudents === 0 && stats.totalCourses === 0)) {
            this.state.set('empty');
          } else {
            setTimeout(() => {
              this.state.set('default');
            }, 1000);
          }
        },
        error: (err) => {
          this.state.set('warning');
          console.error('Error fetching statistics for stats-card:', err);
        }
      });
    });
  }
}
