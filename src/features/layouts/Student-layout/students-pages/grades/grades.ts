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
    
    // 1. Get all student courses
    this.courseService.getAllCourses().subscribe({
      next: (courses) => {
        console.log('--- Student Courses ---', courses);
        if (!courses || courses.length === 0) {
          this.isLoading.set(false);
          return;
        }

        // 2. For each course, fetch midterm and final grades
        const gradeRequests = courses.map(course => {
          const courseId = course.id;
          return forkJoin({
            course: Promise.resolve(course),
            midterm: this.courseService.getMidtermGrade(courseId),
            final: this.courseService.getFinalGrade(courseId)
          });
        });

        forkJoin(gradeRequests).subscribe({
          next: (results: any[]) => {
            console.log('--- Raw Grades Results (Detailed) ---', results);
            
            // Log specifically for E-Business to see what's happening
            const eBus = results.find(r => (r.course.title || r.course.name)?.toLowerCase().includes('business'));
            if (eBus) console.log('>>>> E-BUSINESS RAW DATA:', eBus);

            const processedData = results.map(res => {
              const m = res.midterm?.score !== undefined ? res.midterm.score : (res.midterm?.grade || res.midterm?.data?.score || 0);
              const f = res.final?.score !== undefined ? res.final.score : (res.final?.grade || res.final?.data?.score || 0);
              return {
                id: res.course.id,
                name: res.course.title || res.course.name,
                midterm: m,
                final: f,
                total: m + f
              };
            });
            this.coursesWithGrades.set(processedData);
            this.isLoading.set(false);
          },
          error: (err) => {
            if (err.status === 401) {
              console.warn('Authentication expired for academic service. Please re-login if grades are missing.');
            } else {
              console.error('Error fetching grades:', err);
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
      },
      error: (err) => {
        console.error('Error fetching courses:', err);
        this.isLoading.set(false);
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
