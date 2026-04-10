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
  totalDisabledAccounts = signal<number>(0);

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
        usersRes: this.adminService.getAllUsers(1, 10000),
        coursesRes: this.coursesService.getAllCourseCatalogs()
      }).subscribe({
        next: ({ usersRes, coursesRes }) => {
          // --- معالجة المستخدمين ---
          const allUsers = usersRes.data.items || [];

          const students = allUsers.filter((user: User) => user.roles.includes('Student'));
          const studentsCount = students.length;

          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

          const newStudents = students.filter((user: User) => {
            const joinedDate = new Date(user.createdAt);
            return joinedDate >= thirtyDaysAgo;
          }).length;

          const doctorsCount = allUsers.filter((user: User) => user.roles.includes('Doctor')).length;
          const disabledCount = allUsers.filter((user: User) => !user.isActivated).length;

          // --- معالجة الكورسات ---
          // هنتأكد أولاً إذا كان الرد مصفوفة مباشرة ولا جوه data.items (Pagination)
          const allCourses = Array.isArray(coursesRes) ? coursesRes : (coursesRes?.data?.items || coursesRes?.data || []);
          const activeCoursesCount = allCourses.filter((course: AdminCourseCatalogs) => !course.isDeleted).length;

          // إسناد الأرقام للـ Signals
          this.totalStudents.set(studentsCount);
          this.newStudentsCount.set(newStudents);
          this.totalDoctors.set(doctorsCount);
          this.totalDisabledAccounts.set(disabledCount);
          this.totalActiveCourses.set(activeCoursesCount);

          if (allUsers.length === 0 && allCourses.length === 0) {
            this.state.set('empty');
          } else {
            setTimeout(() => {
              this.state.set('default');
            }, 1500);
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
