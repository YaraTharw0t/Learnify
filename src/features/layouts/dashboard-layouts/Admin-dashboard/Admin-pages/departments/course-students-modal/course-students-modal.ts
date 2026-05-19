import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-course-students-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './course-students-modal.html',
  styleUrl: './course-students-modal.scss'
})
export class CourseStudentsModal implements OnInit {
  @Input() courseId!: string;
  @Input() courseName!: string;
  @Output() close = new EventEmitter<void>();

  private adminService = inject(AdminDashboardService);
  private messageService = inject(MessageService);

  isLoading = signal<boolean>(true);
  students = signal<any[]>([]);

  ngOnInit() {
    this.fetchStudentsDetails();
  }

  t(key: string): string {
    return this.adminService.translate(key);
  }

  fetchStudentsDetails() {
    if (!this.courseId) return;
    
    this.isLoading.set(true);
    this.adminService.getCourseStudentsDetails(this.courseId).subscribe({
      next: (res) => {
        const data = res.data || res;
        this.students.set(Array.isArray(data) ? data : (data.items || []));
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to fetch students details:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not load student details.' });
        this.isLoading.set(false);
        this.closeModal();
      }
    });
  }

  getGradeStatus(grade: number | null): string {
    if (grade === null || grade === undefined) return 'pending';
    return grade >= 50 ? 'pass' : 'fail';
  }

  closeModal() {
    this.close.emit();
  }

  printReport() {
    window.print();
  }
}
