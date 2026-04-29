import { Component, EventEmitter, Input, Output, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';
import { ACADEMIC_URL } from '../../../../../../../Tokens/API-Token';

@Component({
  selector: 'app-manage-lectures-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './manage-lectures-modal.html',
  styleUrl: './manage-lectures-modal.scss',
})
export class ManageLecturesModal implements OnInit {
  @Input() courseId!: string;
  @Input() courseName!: string;
  @Output() close = new EventEmitter<void>();

  private adminService = inject(AdminDashboardService);
  private messageService = inject(MessageService);
  private academicUrl = inject(ACADEMIC_URL);

  lectures = signal<any[]>([]);
  isLoading = signal(false);
  isSubmitting = signal(false);
  errorMessage = signal('');
  
  // Edit mode state
  isEditMode = signal(false);
  editingLectureId = signal<string | null>(null);

  t(key: string): string {
    return this.adminService.translate(key);
  }

  // Form for adding/editing a lecture
  lectureForm = new FormGroup({
    title: new FormControl('', [Validators.required]),
    orderIndex: new FormControl(0, [Validators.required, Validators.min(0)]),
  });

  selectedFile = signal<File | null>(null);
  selectedFilePreview = signal<string | null>(null);

  ngOnInit() {
    this.fetchLectures();
  }

  fetchLectures() {
    this.isLoading.set(true);
    this.adminService.getCourseLectures(this.courseId).subscribe({
      next: (res) => {
        const data = res.data || res;
        this.lectures.set(Array.isArray(data) ? data : (data.items || []));
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to fetch lectures', err);
        this.isLoading.set(false);
      }
    });
  }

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
    if (this.lectureForm.invalid || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    const formData = new FormData();
    formData.append('title', this.lectureForm.get('title')?.value || '');
    formData.append('orderIndex', this.lectureForm.get('orderIndex')?.value?.toString() || '0');
    
    if (this.selectedFile()) {
      // Using 'thumbnail' as seen in Swagger
      formData.append('thumbnail', this.selectedFile()!, this.selectedFile()!.name);
    }

    const request = this.isEditMode() 
      ? this.adminService.updateLecture(this.editingLectureId()!, formData)
      : this.adminService.addLecture(this.courseId, formData);

    request.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.cancelEdit();
        this.fetchLectures();
        const action = this.isEditMode() ? 'updated' : 'added';
        this.messageService.add({ severity: 'success', summary: 'Success', detail: `Lecture ${action} successfully` });
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(err.error?.message || `Failed to ${this.isEditMode() ? 'update' : 'add'} lecture`);
      }
    });
  }

  editLecture(lecture: any) {
    this.isEditMode.set(true);
    this.editingLectureId.set(lecture.id);
    this.lectureForm.patchValue({
      title: lecture.title,
      orderIndex: lecture.orderIndex
    });
    // For editing, we don't necessarily need to change the thumbnail
    this.selectedFilePreview.set(this.getLectureImage(lecture));
  }

  cancelEdit() {
    this.isEditMode.set(false);
    this.editingLectureId.set(null);
    this.lectureForm.reset({ orderIndex: this.lectures().length + 1 });
    this.removeFile();
  }

  deleteLecture(lectureId: string) {
    if (!confirm('Are you sure you want to delete this lecture?')) return;

    this.adminService.deleteLecture(lectureId).subscribe({
      next: () => {
        this.fetchLectures();
        this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Lecture removed' });
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete lecture' });
      }
    });
  }

  getLectureImage(lecture: any): string {
    // Try different possible field names for the image
    const imgPath = lecture.thumbnail || lecture.image || lecture.coverImage || lecture.coverimage;
    
    if (imgPath) {
      if (imgPath.startsWith('http')) return imgPath;
      
      // Remove leading slash if exists to avoid double slashes
      const cleanPath = imgPath.startsWith('/') ? imgPath.slice(1) : imgPath;
      
      // Standard path for images on the academic server
      return `${this.academicUrl}/api/v1/academic/${cleanPath}`;
    }
    
    // Premium placeholder if no image is found
    return `https://placehold.co/400x250/6366f1/ffffff?text=${encodeURIComponent(lecture.title || 'Lecture')}`;
  }

  closeModal() {
    this.close.emit();
  }
}
