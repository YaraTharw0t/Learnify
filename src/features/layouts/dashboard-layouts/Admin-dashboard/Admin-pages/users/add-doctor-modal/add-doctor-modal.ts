import { Component, EventEmitter, Output, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';
import { CreateDoctorPayload } from '../../../../../../interfaces/admin-dashboard';

@Component({
  selector: 'app-add-doctor-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-doctor-modal.html',
  styleUrl: './add-doctor-modal.scss',
})
export class AddDoctorModal implements OnInit {
  @Output() close = new EventEmitter<void>();
  @Output() success = new EventEmitter<void>();

  private adminService = inject(AdminDashboardService);
  private messageService = inject(MessageService);

  isLoading = signal(false);
  errorMessage = signal('');

  // البيانات المطابقة للـ Swagger
  doctorForm = new FormGroup({
    firstName: new FormControl('', [Validators.required, Validators.minLength(2)]),
    lastName: new FormControl('', [Validators.required, Validators.minLength(2)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    gender: new FormControl('', [Validators.required]),
    department: new FormControl('', [Validators.required])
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
    this.close.emit();
  }

  onSubmit() {
    this.doctorForm.markAllAsTouched();

    if (this.doctorForm.invalid || this.isLoading()) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    const formData = this.doctorForm.getRawValue() as CreateDoctorPayload;

    // Calling the actual API Endpoint
    this.adminService.createDoctor(formData).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        const actCode = (res as any).data?.activationCode || (res as any).activationCode;
        
        if (actCode) {
            this.messageService.add({ 
                severity: 'info', 
                summary: 'Doctor Added / Code Generated', 
                detail: `Doctor created successfully! Activation Code: ${actCode} (Please copy this code and share it with the doctor, as email delivery may be delayed).`,
                sticky: true 
            });
        } else {
            this.messageService.add({ 
                severity: 'success', 
                summary: 'Success', 
                detail: 'Doctor added successfully',
                life: 3000 
            });
        }
        this.success.emit(); // يطلب تحديث الجدول
        this.closeModal();
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to create doctor. Please try again.');
        console.error('API Error:', err);
      }
    });
  }
}
