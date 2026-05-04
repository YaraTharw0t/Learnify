import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { DoctorDashboardService } from '../../../../../Services/doctor-dashboard.service';
import { DoctorCourse } from '../../../../../interfaces/doctor-dashboard';

@Component({
  selector: 'app-my-courses',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './my-courses.html',
  styleUrl: './my-courses.scss',
})
export class MyCourses implements OnInit {
  public service = inject(DoctorDashboardService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
  courses = signal<DoctorCourse[]>([]);
  isLoading = signal(true);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadCourses();
    }
  }

  loadCourses() {
    this.isLoading.set(true);
    this.service.getDoctorCourses().subscribe({
      next: (res: any) => {
        const data = res.data || res;
        this.courses.set(data.courses || []);
        this.isLoading.set(false);
      },
      error: (err: any) => {
        console.error('Error loading doctor courses:', err);
        this.isLoading.set(false);
      }
    });
  }

  viewCourse(courseId: string) {
    // Navigate to course details or content management
    this.router.navigate(['/Doctor-dashboard/my-courses', courseId]);
  }

  editContent(courseId: string) {
    // Navigate to lecture/content management for this specific course
    this.router.navigate(['/Doctor-dashboard/my-courses', courseId, 'edit']);
  }

  t(key: string): string {
    return this.service.translate(key);
  }
}
