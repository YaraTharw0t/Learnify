import { Component, EventEmitter, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-create-department-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './create-department-modal.html',
  styleUrl: './create-department-modal.scss'
})
export class CreateDepartmentModal {
  @Output() close = new EventEmitter<void>();
  @Output() created = new EventEmitter<void>();

  private fb = inject(FormBuilder);
  private coursesService = inject(AdminDashboardService);
  private messageService = inject(MessageService);

  deptForm: FormGroup;
  isSubmitting = signal(false);

  constructor() {
    this.deptForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      code: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  onSubmit() {
    if (this.deptForm.invalid) return;

    this.isSubmitting.set(true);
    this.coursesService.createDepartment(this.deptForm.value).subscribe({
      next: () => {
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Success', 
          detail: 'Department created successfully!' 
        });
        this.isSubmitting.set(false);
        this.created.emit();
        this.close.emit();
      },
      error: (err: any) => {
        console.error('Failed to create department', err);
        this.messageService.add({ 
          severity: 'error', 
          summary: 'Error', 
          detail: 'Failed to create department. Please try again.' 
        });
        this.isSubmitting.set(false);
      }
    });
  }
}
