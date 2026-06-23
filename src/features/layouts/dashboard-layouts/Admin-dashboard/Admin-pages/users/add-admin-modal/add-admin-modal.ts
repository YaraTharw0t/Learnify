import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';
import { CreateAdminPayload } from '../../../../../../interfaces/admin-dashboard';

@Component({
  selector: 'app-add-admin-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './add-admin-modal.html',
  styleUrl: './add-admin-modal.scss',
})
export class AddAdminModal {
  @Output() close = new EventEmitter<void>();
  @Output() success = new EventEmitter<void>();

  private adminService = inject(AdminDashboardService);
  private messageService = inject(MessageService);

  isLoading = signal(false);
  errorMessage = signal('');
  showpass = signal(false); // To toggle password visibility

  // البيانات المطابقة للـ Swagger للأدمن
  adminForm = new FormGroup({
    firstName: new FormControl('', [Validators.required, Validators.minLength(2)]),
    lastName: new FormControl('', [Validators.required, Validators.minLength(2)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)])
  });

  closeModal() {
    this.close.emit();
  }

  onSubmit() {
    this.adminForm.markAllAsTouched();

    if (this.adminForm.invalid || this.isLoading()) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    const formData = this.adminForm.getRawValue() as CreateAdminPayload;

    // Calling the actual API Endpoint
    this.adminService.createAdmin(formData).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        const actCode = (res as any).data?.activationCode || (res as any).activationCode;
        
        if (actCode) {
            this.messageService.add({ 
                severity: 'info', 
                summary: 'Admin Added / Code Generated', 
                detail: `Admin created successfully! Activation Code: ${actCode} (Please copy this code and share it with the admin, as email delivery may be delayed).`,
                sticky: true 
            });
        } else {
            this.messageService.add({ 
                severity: 'success', 
                summary: 'Success', 
                detail: 'Admin added successfully',
                life: 3000 
            });
        }
        this.success.emit(); // يطلب تحديث الجدول
        this.closeModal();
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Failed to create admin. Please try again.');
        console.error('API Error:', err);
      }
    });
  }
}
