import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { WelcomeBanner } from './welcome-banner/welcome-banner';
import { AdminDashboardService } from '../../../../../Services/admin-dashboard.service';
import { CreateCourseModal } from './create-course-modal/create-course-modal';
import { CourseList } from './course-list/course-list';

@Component({
  selector: 'app-courses',
  imports: [WelcomeBanner, CreateCourseModal],
  templateUrl: './courses.html',
  styleUrl: './courses.scss',
})
export class Courses implements OnInit {
  private adminService = inject(AdminDashboardService);

  activeCoursesCount = signal(0);
  enrolledStudentsCount = signal(0);

  isCreateCourseModalOpen = signal(false);

  @ViewChild(CourseList) courseList!: CourseList;

  ngOnInit(): void {
    this.fetchCourseStats();
  }

  fetchCourseStats() {
    this.adminService.getAdminReporting().subscribe({
      next: (res) => {
        // الـ API بيرجع الداتا أحياناً بداخل `data` وأحياناً بيبقى هو الـ Object نفسه
        const stats = res?.data || (res as any);

        // جلب الأرقام الحقيقية المظبوطة من الباك إند
        this.activeCoursesCount.set(stats.totalCourses || 0);
        this.enrolledStudentsCount.set(stats.totalStudents || 0);
      },
      error: (err) => console.error('Error fetching course stats:', err)
    });
  }

  handleCreateCourse() {
    this.isCreateCourseModalOpen.set(true);
  }

  closeCreateCourseModal() {
    this.isCreateCourseModalOpen.set(false);
  }

  onCourseCreated() {
    // تحديث الأرقام والجدول فوراً بعد النجاح
    this.fetchCourseStats();
    if (this.courseList) {
      this.courseList.refresh();
    }
  }
}
