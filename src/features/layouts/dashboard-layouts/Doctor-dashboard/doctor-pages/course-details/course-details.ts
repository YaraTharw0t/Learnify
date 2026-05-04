import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DoctorDashboardService } from '../../../../../Services/doctor-dashboard.service';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ProgressBarModule } from 'primeng/progressbar';

@Component({
  selector: 'app-course-details',
  standalone: true,
  imports: [CommonModule, ToastModule, ProgressBarModule],
  templateUrl: './course-details.html',
  styleUrl: './course-details.scss',
  providers: [MessageService]
})
export class CourseDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  public service = inject(DoctorDashboardService);
  private messageService = inject(MessageService);

  private platformId = inject(PLATFORM_ID);
  courseId = signal('');
  courseStats = signal<any>(null);
  lectures = signal<any[]>([]);
  isLoading = signal(true);
  isUploading = signal<string | null>(null); // lectureId if uploading

  ngOnInit() {
    this.route.params.subscribe(params => {
      if (params['courseId']) {
        this.courseId.set(params['courseId']);
        if (isPlatformBrowser(this.platformId)) {
          this.fetchData();
        }
      }
    });
  }

  fetchData() {
    this.isLoading.set(true);
    
    // 1. Get specific course stats from reporting service
    this.service.getCourseStats(this.courseId()).subscribe({
      next: (res) => {
        let stats = res.data || res;
        console.log('Course Stats Response (Reporting):', stats);
        
        // The reporting API uses 'enrolledStudents' instead of 'enrolledCount'
        if (stats.enrolledStudents !== undefined) {
          stats.enrolledCount = stats.enrolledStudents;
        }

        // Keep fallback logic as safety in case reporting API fails or returns 0
        if (!stats.enrolledCount || stats.enrolledCount === 0) {
          console.log('Stats return 0 students, trying fallback from main list...');
          this.service.getDoctorCourses().subscribe(coursesRes => {
            const data = coursesRes.data || coursesRes;
            const courses = data.courses || [];
            
            const currentCourse = courses.find((c: any) => 
              c.id === this.courseId() || 
              c.courseId === this.courseId() || 
              (c.courseName && stats.courseName && c.courseName.trim().toLowerCase() === stats.courseName.trim().toLowerCase())
            );
            
            if (currentCourse) {
              stats.enrolledCount = currentCourse.enrolledStudents || currentCourse.enrolledCount || 0;
              stats.courseName = currentCourse.courseName || stats.courseName;
              this.courseStats.set({...stats});
            }
          });
        }
        
        this.courseStats.set(stats);
      },
      error: (err) => {
        console.error('Error fetching reporting stats:', err);
        this.isLoading.set(false);
      }
    });

    this.service.getCourseLectures(this.courseId()).subscribe({
      next: (res) => {
        const lectureData = Array.isArray(res) ? res : (res.data?.lectures || res.lectures || []);
        console.log('Course Lectures Response:', lectureData);
        this.lectures.set(lectureData);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching lectures:', err);
        this.isLoading.set(false);
      }
    });
  }

  onFileSelected(event: any, type: 'pdf' | 'video' | 'thumb', lectureId: string) {
    const file: File = event.target.files[0];
    if (file) {
      this.isUploading.set(lectureId);
      let upload$;
      
      if (type === 'pdf') {
        upload$ = this.service.uploadLecturePdf(lectureId, file);
      } else if (type === 'video') {
        upload$ = this.service.uploadLectureVideo(lectureId, file);
      } else {
        upload$ = this.service.uploadLectureThumb(lectureId, file);
      }

      upload$.subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Upload Successful',
            detail: `${type.toUpperCase()} has been uploaded successfully.`
          });
          this.isUploading.set(null);
          this.fetchData(); // Refresh to show new files if needed
        },
        error: (err) => {
          console.error('Upload error:', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Upload Failed',
            detail: err.error?.message || err.message || 'Server connection error (CORS).'
          });
          this.isUploading.set(null);
        }
      });
    }
  }

  goBack() {
    this.router.navigate(['/Doctor-dashboard/my-courses']);
  }

  t(key: string): string {
    return this.service.translate(key);
  }
}
