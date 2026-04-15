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
  // بنتحكم في حالة المكون عشان نعرف نظهره إمتى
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

  private getValueByPossibleKeys(obj: any, keys: string[]): number {
    if (!obj) return 0;
    for (const key of keys) {
      if (obj[key] !== undefined && obj[key] !== null) {
        const val = Number(obj[key]);
        return isNaN(val) ? 0 : val;
      }
    }
    // بحث ذكي عن أول حقل رقمي لو كل الأسماء فشلت
    const numericKeys = Object.keys(obj).filter(k => 
      typeof obj[k] === 'number' || (!isNaN(Number(obj[k])) && typeof obj[k] !== 'boolean')
    ).filter(k => !k.toLowerCase().includes('id'));
    
    if (numericKeys.length > 0) {
      const val = Number(obj[numericKeys[0]]);
      return isNaN(val) ? 0 : val;
    }
    return 0;
  }

  fetchStatistics() {
    import('rxjs').then(({ forkJoin }) => {
      forkJoin({
        reportingRes: this.adminService.getAdminReporting(),
        usersRes: this.adminService.getAllUsers(1, 10000)
      }).subscribe({
        next: ({ reportingRes, usersRes }) => {
          const stats = reportingRes?.data || (reportingRes as any);

          if (!stats) {
            console.error('StatsCard: No stats data found in response', reportingRes);
            this.state.set('warning');
            return;
          }

          // --- 1. جلب القيم الأساسية مع الكاشف الذكي فقط (بدون جمع يدوي) ---
          const studentsVal = this.getValueByPossibleKeys(stats, ['totalStudents', 'studentsCount', 'allStudents', 'countStudents']);
          const doctorsVal = this.getValueByPossibleKeys(stats, ['totalDoctors', 'doctorsCount', 'allDoctors', 'countDoctors']);
          const coursesVal = this.getValueByPossibleKeys(stats, ['totalCourses', 'coursesCount', 'allCourses', 'activeCourses', 'countCourses']);

          this.totalStudents.set(studentsVal);
          this.totalDoctors.set(doctorsVal);
          this.totalActiveCourses.set(coursesVal);
          
          this.systemAttendanceAverage.set(Number(stats.systemAttendanceAverage || (stats as any).avgAttendance || 0));

          // --- 3. حساب الطلاب الجدد من الـ Users API ---
          const allUsers = (usersRes?.data?.items || (usersRes as any)?.items) || [];
          const students = allUsers.filter((user: User) => user.roles?.includes('Student'));

          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

          const newStudents = students.filter((user: User) => {
            const joinedDate = new Date(user.createdAt);
            return !isNaN(joinedDate.getTime()) && joinedDate >= thirtyDaysAgo;
          }).length;

          this.newStudentsCount.set(newStudents);

          // --- 4. تحديث الحالة النهائية للمكون ---
          if (this.totalStudents() === 0 && this.totalActiveCourses() === 0 && this.totalDoctors() === 0) {
            this.state.set('empty');
          } else {
            // إضافة تأخير بسيط للودينج لضمان النعومة
            setTimeout(() => this.state.set('default'), 500);
          }
        },
        error: (err) => {
          this.state.set('warning');
          console.error('StatsCard: Error fetching statistics:', err);
        }
      });
    });
  }
}
