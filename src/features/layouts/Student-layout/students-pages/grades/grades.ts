import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CourseService } from '../../../../Services/course.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-student-grades',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './grades.html',
  styleUrl: './grades.scss'
})
export class StudentGrades implements OnInit {
  private courseService = inject(CourseService);
  
  coursesWithGrades = signal<any[]>([]);
  totalGPA = signal<number>(0);
  isLoading = signal<boolean>(true);
  private pollingInterval: any;

  ngOnInit() {
    this.fetchGrades(true);
    // Poll every 10 seconds to keep grades in sync
    this.pollingInterval = setInterval(() => this.fetchGrades(false), 10000);
  }

  ngOnDestroy() {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
    }
  }

  fetchGrades(showLoader: boolean = true) {
    if (showLoader) this.isLoading.set(true);
    
    // 1. Get student courses and grades from the new unified endpoint
    this.courseService.getMyCoursesGrades().subscribe({
      next: (res) => {
        const data = Array.isArray(res) ? res : (res?.items || []);
        console.log('--- My Courses Grades Response ---', data);
        
        const processedData = data.map((item: any) => {
          return {
            id: item.courseId,
            name: item.courseName,
            doctorName: item.doctorName,
            gradeLetter: item.grades?.gradeLetter,
            midterm: item.grades?.midterm || 0,
            final: item.grades?.final || 0,
            total: item.grades?.total || 0,
            coverImage: this.courseService.getFullImageUrl(item.coverImageUrl)
          };
        });
        
        this.coursesWithGrades.set(processedData);
        this.isLoading.set(false);
      },
      error: (err) => {
        if (err.status === 401) {
          console.warn('Authentication expired for academic service. Please re-login if grades are missing.');
        } else {
          console.error('Error fetching my courses grades:', err);
        }
        this.isLoading.set(false);
      }
    });

        // 3. Fetch Overall GPA
        this.courseService.getGPA().subscribe({
          next: (res) => {
            console.log('--- GPA Response ---', res);
            this.totalGPA.set(res?.gpa || res?.data?.gpa || 0);
          }
        });
  }

  getGradeStatus(total: number): string {
    if (total >= 85) return 'Excellent';
    if (total >= 75) return 'Very Good';
    if (total >= 65) return 'Good';
    if (total >= 50) return 'Pass';
    return 'Fail';
  }
}
