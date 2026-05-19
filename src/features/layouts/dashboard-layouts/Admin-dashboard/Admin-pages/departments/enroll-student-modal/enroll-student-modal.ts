import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';

@Component({
  selector: 'app-enroll-student-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './enroll-student-modal.html',
  styleUrl: './enroll-student-modal.scss'
})
export class EnrollStudentModal implements OnInit {
  @Input() courseId!: string;
  @Input() departmentId!: string;
  @Output() close = new EventEmitter<void>();
  @Output() success = new EventEmitter<void>();

  private adminService = inject(AdminDashboardService);
  private messageService = inject(MessageService);

  students = signal<any[]>([]);
  selectedStudentIds = signal<string[]>([]);
  isLoading = signal(false);
  isSubmitting = signal(false);

  t(key: string): string {
    return this.adminService.translate(key);
  }

  ngOnInit() {
    this.fetchDepartmentStudents();
  }

  fetchDepartmentStudents() {
    this.isLoading.set(true);
    // Ideally we would have a specific endpoint for department students,
    // but for now we fetch all students and filter locally if needed,
    // or use the auth users endpoint
    this.adminService.getAllUsers(1, 1000, undefined, true).subscribe({
      next: (res) => {
        const users = res.data?.items || [];
        const deptStudents = users.filter((u: any) => 
          u.roles?.includes('Student') && 
          u.isActivated
        );
        this.students.set(deptStudents);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to fetch students', err);
        this.isLoading.set(false);
      }
    });
  }

  toggleStudentSelection(studentId: string) {
    const current = this.selectedStudentIds();
    if (current.includes(studentId)) {
      this.selectedStudentIds.set(current.filter(id => id !== studentId));
    } else {
      this.selectedStudentIds.set([...current, studentId]);
    }
  }

  selectAll() {
    if (this.selectedStudentIds().length === this.students().length) {
      this.selectedStudentIds.set([]); // Deselect all
    } else {
      this.selectedStudentIds.set(this.students().map(s => s.userId || s.id));
    }
  }

  submitEnrollment() {
    if (this.selectedStudentIds().length === 0) return;

    this.isSubmitting.set(true);
    
    const payload = {
      studentIds: this.selectedStudentIds()
    };

    this.adminService.enrollStudentsInCourse(this.courseId, payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Students enrolled successfully.' });
        this.isSubmitting.set(false);
        this.success.emit();
        this.close.emit();
      },
      error: (err) => {
        console.error('Failed to enroll students', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to enroll students.' });
        this.isSubmitting.set(false);
      }
    });
  }
}
