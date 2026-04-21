import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CourseService } from '../../../../Services/course.service';
import { Lecture } from '../../../../interfaces/lecture';

@Component({
  selector: 'app-lecture-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './lecture-details.html',
  styleUrl: './lecture-details.scss',
})
export class LectureDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private courseService = inject(CourseService);

  courseId = signal<string | null>(null);
  lectureId = signal<string | null>(null);
  lecture = signal<Lecture | null>(null);
  isLoading = signal(true);

  ngOnInit(): void {
    // بنطلّع الـ parameters من الـ route
    this.courseId.set(this.route.snapshot.paramMap.get('courseId'));
    this.lectureId.set(this.route.snapshot.paramMap.get('lectureId'));

    if (this.courseId() && this.lectureId()) {
      this.fetchLectureDetails();
    } else {
      this.isLoading.set(false);
    }
  }

  fetchLectureDetails(): void {
    const cId = this.courseId();
    const lId = this.lectureId();
    if (!cId || !lId) return;

    this.courseService.getLectureDetails(cId, lId).subscribe({
      next: (res) => {
        this.lecture.set(res);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching lecture details:', err);
        this.isLoading.set(false);
      }
    });
  }

  markAsWatched(): void {
    const lId = this.lectureId();
    if (!lId) return;

    this.courseService.markAsViewed(lId).subscribe({
      next: (res) => {
        console.log('Lecture marked as viewed:', res);
        // ممكن هنا نحدّث حالة الصفحة أو نظهر رسالة (toast)
      }
    });
  }
}
