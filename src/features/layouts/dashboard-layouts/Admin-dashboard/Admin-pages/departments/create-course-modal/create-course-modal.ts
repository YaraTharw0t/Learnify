import { Component, EventEmitter, OnInit, Output, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';

@Component({
  selector: 'app-create-course-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './create-course-modal.html',
  styleUrl: './create-course-modal.scss',
})
export class CreateCourseModal implements OnInit {
  @Output() close = new EventEmitter<void>();
  @Output() success = new EventEmitter<void>();

  @Input() departmentId!: string;
  @Input() courseData?: any;

  private adminDashboardService = inject(AdminDashboardService);
  private messageService = inject(MessageService);

  isLoading = signal(false);
  errorMessage = signal('');
  isEditMode = signal(false);
  
  doctorsList = signal<any[]>([]);
  selectedFile = signal<File | null>(null);
  selectedFilePreview = signal<string | null>(null);

  // Form matching Swagger: name, description, doctorId
  courseForm = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(3)]),
    description: new FormControl(''),
    doctorId: new FormControl('', [Validators.required])
  });

  ngOnInit() {
    this.fetchDoctors();
    
    if (this.courseData) {
      this.isEditMode.set(true);
      this.courseForm.patchValue({
        name: this.courseData.name,
        description: this.courseData.description,
        doctorId: this.courseData.doctorId || this.courseData.doctor?.id
      });
      
      // If there's an existing image, show it
      const existingImg = this.courseData.coverImageUrl || this.courseData.coverImage || this.courseData.imageUrl;
      if (existingImg) {
        this.selectedFilePreview.set(existingImg);
      }
    }
  }

  fetchDoctors() {
    this.adminDashboardService.getAllUsers(1, 1000, undefined, true).subscribe({
      next: (res) => {
        const users = res.data?.items || [];
        const doctors = users.filter((u: any) => u.roles?.includes('Doctor') && u.isActivated);
        this.doctorsList.set(doctors);
      },
      error: (err) => console.error('Failed to fetch doctors', err)
    });
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      if (!file.type.match(/image\/*/) && !file.type.includes('octet-stream')) {
        this.errorMessage.set('Please select a valid image file');
        return;
      }
      
      const maxSizeInMB = 2;
      const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
      if (file.size > maxSizeInBytes) {
        this.errorMessage.set(`File size is too large. Maximum allowed size is ${maxSizeInMB}MB.`);
        return;
      }

      this.selectedFile.set(file);
      this.errorMessage.set('');

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedFilePreview.set(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  }

  removeFile() {
    this.selectedFile.set(null);
    this.selectedFilePreview.set(null);
  }

  closeModal() {
    this.close.emit();
  }

  onSubmit() {
    this.courseForm.markAllAsTouched();

    if (this.courseForm.invalid) {
      this.errorMessage.set('Please fill out all required fields.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    const formData = new FormData();
    formData.append('name', this.courseForm.get('name')?.value || '');
    formData.append('description', this.courseForm.get('description')?.value || '');
    formData.append('doctorId', this.courseForm.get('doctorId')?.value || '');
    formData.append('departmentId', this.departmentId);
    
    if (this.selectedFile()) {
      formData.append('coverimage', this.selectedFile() as File);
    }

    const request = this.isEditMode() 
      ? this.adminDashboardService.updateCourse(this.courseData.id || this.courseData.courseId, formData)
      : this.adminDashboardService.createCourse(formData);

    request.subscribe({
      next: (res) => {
        this.isLoading.set(false);
        this.messageService.add({ 
            severity: 'success', 
            summary: 'Success', 
            detail: `Course ${this.isEditMode() ? 'updated' : 'created'} successfully`,
            life: 3000 
        });
        this.success.emit();
        this.closeModal();
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || `Failed to ${this.isEditMode() ? 'update' : 'create'} course. Please try again.`);
        console.error('API Error:', err);
      }
    });
  }
}
