import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CourseService } from '../../../../../Services/course.service';
import { Course } from '../../../../../interfaces/course';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';

@Component({
  selector: 'app-courses-section',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './courses-section.html',
  styleUrl: './courses-section.scss',
})
export class CoursesSection implements OnInit {
  public courseService = inject(CourseService);

  courses = signal<Course[]>([]);
  isLoading = signal(true);

  ngOnInit(): void {
    this.getAllCourses();
  }

  getAllCourses() {
    this.courseService.getAllCourses().subscribe({
      next: (res: any) => {
        console.log('--- ALL COURSES RESPONSE ---', res);
        const data = res.data || res;
        const topCourses = Array.isArray(data) ? data.slice(0, 3) : [];
        
        if (topCourses.length === 0) {
          this.isLoading.set(false);
          return;
        }

        const instructorRequests = topCourses.map(course => {
          return this.courseService.getCourseInstructor(course.id).pipe(
            catchError((err) => {
              console.error(`Error fetching instructor for course ${course.id}:`, err);
              return of({ name: 'Academic Doctor' });
            })
          );
        });

        forkJoin(instructorRequests).subscribe({
          next: (instructorsResult: any[]) => {
            topCourses.forEach((course, index) => {
              const instr = instructorsResult[index];
              // تصحيح: الخانة اسمها name مش title
              course.title = course.name; 
              course.instructor = instr?.fullName || instr?.name || 'Academic Expert';
              
              // تصحيح مسار الصورة
              if (course.coverImageUrl && !course.coverImageUrl.startsWith('http')) {
                 course.coverImageUrl = this.courseService.getFullImageUrl(course.coverImageUrl);
              }
            });
            this.courses.set(topCourses);
            this.isLoading.set(false);
          },
          error: () => {
            // لو الـ API اتقفل (403) بنعرض أسماء افتراضية شيك
            topCourses.forEach(course => {
              course.instructor = 'Learnify Expert';
            });
            this.courses.set(topCourses);
            this.isLoading.set(false);
          }
        });
      },
      error: (err) => {
        console.error('Error fetching courses:', err);
        this.isLoading.set(false);
      }
    });
  }
}
