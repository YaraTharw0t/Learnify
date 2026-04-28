import { Component, EventEmitter, Output, signal, inject } from '@angular/core';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';
import { AddStudentModal } from '../add-student-modal/add-student-modal';
import { AddDoctorModal } from '../add-doctor-modal/add-doctor-modal';
import { AddAdminModal } from '../add-admin-modal/add-admin-modal';

@Component({
  selector: 'app-users-header',
  standalone: true,
  imports: [AddStudentModal, AddDoctorModal, AddAdminModal],
  templateUrl: './users-header.html',
  styleUrl: './users-header.scss',
})
export class UsersHeader {
  private adminService = inject(AdminDashboardService);
  showAddStudentModal = signal(false);
  showAddDoctorModal = signal(false);
  showAddAdminModal = signal(false);

  t(key: string): string {
    return this.adminService.translate(key);
  }

  @Output() success = new EventEmitter<void>();

  openAddStudent() {
    this.showAddStudentModal.set(true);
  }

  closeAddStudent() {
    this.showAddStudentModal.set(false);
  }

  openAddDoctor() {
    this.showAddDoctorModal.set(true);
  }

  closeAddDoctor() {
    this.showAddDoctorModal.set(false);
  }

  openAddAdmin() {
    this.showAddAdminModal.set(true);
  }

  closeAddAdmin() {
    this.showAddAdminModal.set(false);
  }

  onStudentAdded() {
    this.closeAddStudent();
    this.success.emit();
  }

  onDoctorAdded() {
    this.closeAddDoctor();
    this.success.emit();
  }

  onAdminAdded() {
    this.closeAddAdmin();
  }
}
