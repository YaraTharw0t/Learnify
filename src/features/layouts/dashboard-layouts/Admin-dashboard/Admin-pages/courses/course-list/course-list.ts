import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminCourseCatalogsService } from '../../../../../../Services/admin-course-catalogs.service';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './course-list.html',
  styleUrl: './course-list.scss',
})
export class CourseList implements OnInit {
  private coursesService = inject(AdminCourseCatalogsService);

  courses = signal<any[]>([]);
  isLoading = signal(true);
  errorMessage = signal('');

  ngOnInit() {
    this.fetchCourses();
  }

  fetchCourses() {
    this.isLoading.set(true);
    this.errorMessage.set('');
    
    this.coursesService.getAllCourseCatalogs().subscribe({
      next: (res) => {
        // Handling both { data: [...] } and root array responses
        const data = res.data || res;
        this.courses.set(Array.isArray(data) ? data : (data.items || []));
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to fetch courses', err);
        this.errorMessage.set('Failed to load courses catalog.');
        this.isLoading.set(false);
      }
    });
  }

  // Public method for parent components to trigger refresh
  refresh() {
    this.fetchCourses();
  }

  getDoctorName(course: any): string {
    if (course.doctor) {
        return course.doctor.fullName || (course.doctor.firstName + ' ' + course.doctor.lastName);
    }
    return course.instructorName || 'N/A';
  }
}
