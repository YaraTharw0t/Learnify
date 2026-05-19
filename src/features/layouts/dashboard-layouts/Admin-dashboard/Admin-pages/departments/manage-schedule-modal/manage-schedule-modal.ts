import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';

@Component({
  selector: 'app-manage-schedule-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './manage-schedule-modal.html',
  styleUrl: './manage-schedule-modal.scss',
})
export class ManageScheduleModal {
  @Input() departmentId!: string;
  @Input() departmentName!: string;
  @Output() close = new EventEmitter<void>();

  private adminService = inject(AdminDashboardService);
  private messageService = inject(MessageService);

  t(key: string): string {
    return this.adminService.translate(key);
  }

  isSubmitting = signal(false);
  selectedFile = signal<File | null>(null);
  selectedFilePreview = signal<string | null>(null);

  scheduleForm = new FormGroup({
    type: new FormControl('ClassSchedule', [Validators.required]),
    academicYear: new FormControl('2025/2026', [Validators.required]),
  });

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile.set(file);
      const reader = new FileReader();
      reader.onload = (e: any) => this.selectedFilePreview.set(e.target.result);
      reader.readAsDataURL(file);
    }
  }

  removeFile() {
    this.selectedFile.set(null);
    this.selectedFilePreview.set(null);
  }

  onSubmit() {
    if (this.scheduleForm.invalid || !this.selectedFile() || this.isSubmitting()) {
      if (!this.selectedFile()) {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Please select a schedule image' });
      }
      return;
    }

    this.isSubmitting.set(true);
    const formData = new FormData();
    formData.append('type', this.scheduleForm.get('type')?.value || '');
    formData.append('departmentId', this.departmentId);
    formData.append('academicYear', this.scheduleForm.get('academicYear')?.value || '');
    formData.append('image', this.selectedFile()!, this.selectedFile()!.name);

    this.adminService.uploadSchedule(formData).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Schedule uploaded successfully' });
        this.close.emit();
      },
      error: (err) => {
        console.error('Upload failed', err);
        this.isSubmitting.set(false);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed to upload schedule' });
      }
    });
  }

  closeModal() {
    this.close.emit();
  }
}
