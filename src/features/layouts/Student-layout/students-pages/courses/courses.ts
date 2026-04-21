import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CourseService } from '../../../../Services/course.service';
import { Course } from '../../../../interfaces/course';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './courses.html',
  styleUrl: './courses.scss',
})
export class Courses implements OnInit {
  private courseService = inject(CourseService);

  allCourses = signal<Course[]>([]);
  isLoading = signal(true);

  ngOnInit(): void {
    this.getAllCourses();
  }

  getAllCourses() {
    this.courseService.getAllCourses().subscribe({
      next: (res) => {
        // بنعرض كل الكورسات في الصفحة دي
        this.allCourses.set(res);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching all courses:', err);
        this.isLoading.set(false);
      }
    });
  }
}
