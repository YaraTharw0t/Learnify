import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CourseService } from '../../../../Services/course.service';
import { Lecture } from '../../../../interfaces/lecture';

@Component({
  selector: 'app-lectures',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './lectures.html',
  styleUrl: './lectures.scss',
})
export class Lectures implements OnInit {
  private route = inject(ActivatedRoute);
  private courseService = inject(CourseService);

  courseId = signal<string | null>(null);
  lectures = signal<Lecture[]>([]);
  isLoading = signal(true);

  ngOnInit(): void {
    // بنجيب الـ courseId من الـ route parameters
    this.courseId.set(this.route.snapshot.paramMap.get('courseId'));

    if (this.courseId()) {
      this.fetchLectures();
    } else {
      this.isLoading.set(false);
    }
  }

  fetchLectures(): void {
    const id = this.courseId();
    if (!id) return;

    this.courseService.getLecturesByCourseId(id).subscribe({
      next: (res) => {
        this.lectures.set(res);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching lectures:', err);
        this.isLoading.set(false);
      }
    });
  }
}
