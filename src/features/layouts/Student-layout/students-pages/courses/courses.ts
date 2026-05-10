import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CourseService } from '../../../../Services/course.service';
import { Course } from '../../../../interfaces/course';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './courses.html',
  styleUrl: './courses.scss',
})
export class Courses implements OnInit {
  public courseService = inject(CourseService);

  allCourses = signal<Course[]>([]);
  isLoading = signal(true);

  ngOnInit(): void {
    this.getAllCourses();
  }

  getAllCourses() {
    this.courseService.getAllCourses().subscribe({
      next: (res) => {
        const courses = res;
        const instructorRequests = courses.map(course => {
          return this.courseService.getCourseInstructor(course.id).pipe(
            switchMap(instr => {
              if (instr && instr.doctorId && (!instr.fullName || instr.fullName === "")) {
                return this.courseService.getDoctorDetails(instr.doctorId).pipe(
                  map(doc => ({ ...instr, fullName: doc?.fullName || doc?.userName || 'Doctor' })),
                  catchError(() => of(instr))
                );
              }
              return of(instr);
            }),
            catchError(() => of({ fullName: 'Doctor', name: 'Doctor' }))
          );
        });

        forkJoin(instructorRequests).subscribe({
          next: (instructorsResult: any[]) => {
            courses.forEach((course, index) => {
              const instr = instructorsResult[index];
              // تصحيح: الخانة اسمها name مش title
              course.title = course.name;
              course.instructor = instr?.fullName || instr?.name || 'Academic Expert';

              // تصحيح مسار الصورة
              if (course.coverImageUrl && !course.coverImageUrl.startsWith('http')) {
                course.coverImageUrl = this.courseService.getFullImageUrl(course.coverImageUrl);
              }
            });
            this.allCourses.set(courses);
            this.isLoading.set(false);
          },
          error: () => {
            courses.forEach(course => {
              course.instructor = 'Learnify Expert';
            });
            this.allCourses.set(courses);
            this.isLoading.set(false);
          }
        });
      },
      error: (err) => {
        console.error('Error fetching all courses:', err);
        this.allCourses.set([]);
        this.isLoading.set(false);
      }
    });
  }
}
