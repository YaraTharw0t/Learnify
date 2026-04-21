import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CourseService } from '../../../../../Services/course.service';
import { Course } from '../../../../../interfaces/course';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-courses-section',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './courses-section.html',
  styleUrl: './courses-section.scss',
})
export class CoursesSection implements OnInit {
  private courseService = inject(CourseService);

  courses = signal<Course[]>([]);
  isLoading = signal(true);

  ngOnInit(): void {
    this.getAllCourses();
  }

  getAllCourses() {
    this.courseService.getAllCourses().subscribe({
      next: (res) => {
        // بناخد أول 3 كورسات بس عشان نعرضهم في الصفحة الرئيسية
        this.courses.set(res.slice(0, 3));
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching courses:', err);
        this.isLoading.set(false);
      }
    });
  }
}
