import { Component, EventEmitter, Output, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';
import { CreateStudentPayload } from '../../../../../../interfaces/admin-dashboard';

@Component({
  selector: 'app-add-student-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-student-modal.html',
  styleUrl: './add-student-modal.scss',
})
export class AddStudentModal implements OnInit {
  @Output() close = new EventEmitter<void>();
  @Output() success = new EventEmitter<void>();

  private adminService = inject(AdminDashboardService);
  private messageService = inject(MessageService);

  isLoading = signal(false);
  errorMessage = signal('');
  generatedCode = signal<string | null>(null);

  // البيانات المطابقة للـ Swagger
  studentForm = new FormGroup({
    firstName: new FormControl('', [Validators.required, Validators.minLength(2)]),
    lastName: new FormControl('', [Validators.required, Validators.minLength(2)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    gender: new FormControl('', [Validators.required]),
    departmentId: new FormControl('', [Validators.required])
  });

  departments = signal<any[]>([]);

  ngOnInit() {
    this.loadDepartments();
  }

  loadDepartments() {
    this.adminService.getDepartments().subscribe({
      next: (res) => {
        const data = res.data || res;
        this.departments.set(Array.isArray(data) ? data : (data.items || []));
      },
      error: (err) => {
        console.error('Failed to load departments', err);
      }
    });
  }

  closeModal() {
    if (this.generatedCode()) {
        this.success.emit(); // Emit success to refresh table when closing
    }
    this.close.emit();
  }

  onSubmit() {
    this.studentForm.markAllAsTouched();

    if (this.studentForm.invalid || this.isLoading()) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    const formData = this.studentForm.getRawValue() as CreateStudentPayload;

    // Calling the actual API Endpoint
    this.adminService.createStudent(formData).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        const actCode = (res as any).data?.activationCode || (res as any).activationCode;
        
        if (actCode) {
            this.generatedCode.set(actCode);
            // DO NOT emit success here, otherwise the parent will close the modal instantly
        } else {
            this.messageService.add({ 
                severity: 'success', 
                summary: 'Success', 
                detail: 'Student added successfully',
                life: 3000 
            });
            this.success.emit();
            this.closeModal();
        }
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to create student. Please try again.');
        console.error('API Error:', err);
      }
    });
  }
}
