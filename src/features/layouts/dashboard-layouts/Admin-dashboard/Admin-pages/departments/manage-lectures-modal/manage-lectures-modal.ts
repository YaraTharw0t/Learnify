import { Component, EventEmitter, Input, Output, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';
import { ACADEMIC_URL } from '../../../../../../../Tokens/API-Token';
import { forkJoin, of, catchError } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-manage-lectures-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfirmDialogModule],
  providers: [ConfirmationService],
  templateUrl: './manage-lectures-modal.html',
  styleUrl: './manage-lectures-modal.scss',
})
export class ManageLecturesModal implements OnInit {
  @Input() courseId!: string;
  @Input() courseName!: string;
  @Output() close = new EventEmitter<void>();

  public adminService = inject(AdminDashboardService);
  private messageService = inject(MessageService);
  private academicUrl = inject(ACADEMIC_URL);
  private confirmationService = inject(ConfirmationService);

  lectures = signal<any[]>([]);
  isLoading = signal(false);
  isSubmitting = signal(false);
  errorMessage = signal('');
  
  // Edit mode state
  isEditMode = signal(false);
  editingLectureId = signal<string | null>(null);

  // Assignment mode state
  isAssignmentMode = signal(false);
  activeLectureId = signal<string | null>(null);

  // Quiz mode state
  isQuizMode = signal(false);

  t(key: string): string {
    return this.adminService.translate(key);
  }

  // Form for adding/editing a lecture
  lectureForm = new FormGroup({
    title: new FormControl('', [Validators.required]),
    orderIndex: new FormControl(0, [Validators.required, Validators.min(0)]),
    isPublished: new FormControl(true)
  });

  // Form for adding an assignment
  assignmentForm = new FormGroup({
    title: new FormControl('', [Validators.required]),
    description: new FormControl(''),
    deadline: new FormControl('', [Validators.required]),
    requiresFile: new FormControl(true),
    requiresUrl: new FormControl(false)
  });

  // Form for adding a quiz
  quizForm = new FormGroup({
    timeLimitInMinutes: new FormControl(30, [Validators.required, Validators.min(1)]),
    maxAttempts: new FormControl(1, [Validators.required, Validators.min(1)])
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
      error: (err: any) => {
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
    formData.append('isPublished', this.lectureForm.get('isPublished')?.value ? 'true' : 'false');
    
    if (this.selectedFile()) {
      // Using 'thumbnail' as per Swagger documentation provided by user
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
      orderIndex: lecture.orderIndex,
      isPublished: lecture.isPublished !== false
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
    this.confirmationService.confirm({
      message: 'Are you sure you want to delete this lecture?',
      header: 'Delete Confirmation',
      icon: 'bi bi-exclamation-triangle-fill',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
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
    });
  }

  getLectureImage(lecture: any): string {
    const imgPath = lecture.thumbnailUrl || lecture.imageUrl || lecture.thumbnail || lecture.image || lecture.coverImage;
    return this.adminService.getFullImageUrl(imgPath);
  }

  onImageError(event: any) {
    this.adminService.handleImageError(event);
  }

  closeModal() {
    this.close.emit();
  }

  // --- Assignment Management ---
  openAssignmentForm(lecture: any) {
    this.isAssignmentMode.set(true);
    this.isQuizMode.set(false);
    this.activeLectureId.set(lecture.id);
    this.assignmentForm.reset({ requiresFile: true, requiresUrl: false });
    // Scroll to top to see the form
    document.querySelector('.modal-body')?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelAssignment() {
    this.isAssignmentMode.set(false);
    this.activeLectureId.set(null);
  }

  submitAssignment() {
    if (this.assignmentForm.invalid || this.isSubmitting()) return;
    this.isSubmitting.set(true);

    const payload = {
      lectureId: this.activeLectureId()!,
      title: this.assignmentForm.value.title || '',
      description: this.assignmentForm.value.description || '',
      deadline: new Date(this.assignmentForm.value.deadline || '').toISOString(),
      requiresFile: this.assignmentForm.value.requiresFile || false,
      requiresUrl: this.assignmentForm.value.requiresUrl || false
    };

    this.adminService.createAssignment(payload).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Assignment created successfully' });
        this.cancelAssignment();
        this.fetchLectures();
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to create assignment');
      }
    });
  }

  // --- Quiz Management ---
  openQuizForm(lecture: any) {
    this.isQuizMode.set(true);
    this.isAssignmentMode.set(false);
    this.activeLectureId.set(lecture.id);
    this.quizForm.reset({ timeLimitInMinutes: 30, maxAttempts: 1 });
    document.querySelector('.modal-body')?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelQuiz() {
    this.isQuizMode.set(false);
    this.activeLectureId.set(null);
  }

  submitQuiz() {
    if (this.quizForm.invalid || this.isSubmitting()) return;
    this.isSubmitting.set(true);

    const timeLimit = this.quizForm.value.timeLimitInMinutes || 30;
    const maxAttempts = this.quizForm.value.maxAttempts || 1;

    this.adminService.createQuiz(this.activeLectureId()!, this.courseId, timeLimit, maxAttempts).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Quiz config created successfully' });
        this.cancelQuiz();
        this.fetchLectures();
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to create quiz');
      }
    });
  }
}
