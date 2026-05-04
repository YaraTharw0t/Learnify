import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-course-stats-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './course-stats-modal.html',
  styleUrl: './course-stats-modal.scss'
})
export class CourseStatsModal implements OnInit {
  @Input() courseId!: string;
  @Input() courseName!: string;
  @Output() close = new EventEmitter<void>();

  private adminService = inject(AdminDashboardService);
  private messageService = inject(MessageService);

  isLoading = signal<boolean>(true);
  stats = signal<any>(null);

  ngOnInit() {
    this.fetchCourseStats();
  }

  t(key: string): string {
    return this.adminService.translate(key);
  }

  fetchCourseStats() {
    if (!this.courseId) return;
    
    this.isLoading.set(true);
    this.adminService.getCourseStats(this.courseId).subscribe({
      next: (res) => {
        // Handle generic generic response structure
        const data = res.data || res;
        this.stats.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to fetch course stats:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not load course statistics.' });
        this.isLoading.set(false);
        this.closeModal();
      }
    });
  }

  closeModal() {
    this.close.emit();
  }

  printReport() {
    window.print();
  }
}
