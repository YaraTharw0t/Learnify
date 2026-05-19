import { Component, inject, Input, OnInit, OnChanges, SimpleChanges, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DoctorDashboardService } from '../../../../../../Services/doctor-dashboard.service';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-grading-queue',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './grading-queue.html',
  styleUrl: './grading-queue.scss',
})
export class GradingQueue implements OnInit, OnChanges {
  @Input() courses: any[] = [];
  public service: DoctorDashboardService = inject(DoctorDashboardService);
  
  studentsQueue = signal<any[]>([]);
  isLoading = signal(false);
  private hasFetched = false;

  ngOnInit() {
    this.checkAndFetch();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['courses'] && this.courses && this.courses.length > 0 && !this.hasFetched) {
      this.checkAndFetch();
    }
  }

  private checkAndFetch() {
    if (this.courses && this.courses.length > 0) {
      this.hasFetched = true;
      this.fetchStudentsForQueue(this.courses[0].courseId);
    }
  }

  fetchStudentsForQueue(courseId: string) {
    this.isLoading.set(true);
    
    forkJoin({
      details: this.service.getCourseStudentsDetails(courseId),
      grades: this.service.getCourseGrades(courseId)
    }).subscribe({
      next: (res: any) => {
        const studentDetails = Array.isArray(res.details) ? res.details : (res.details?.data || []);
        const studentGrades = Array.isArray(res.grades) ? res.grades : (res.grades?.data || res.grades?.items || []);
        
        const mapped = studentDetails.slice(0, 5).map((detail: any) => {
          const studentId = detail.id || detail.studentId || detail.userId;
          const gradeEntry = studentGrades.find((g: any) => (g.id === studentId || g.studentId === studentId));
          
          const mGrade = gradeEntry?.grades?.midterm || 0;
          const fGrade = gradeEntry?.grades?.final || 0;
          const total = gradeEntry?.grades?.total || (mGrade + fGrade);

          return {
            id: studentId,
            name: detail.fullName || detail.name || `Student (${studentId.substring(0, 5)})`,
            total: total,
            status: total >= 50 ? 'Passed' : 'Failed'
          };
        });

        this.studentsQueue.set(mapped);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }
}
