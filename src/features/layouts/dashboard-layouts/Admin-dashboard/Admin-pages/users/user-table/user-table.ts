import { Component, inject, OnInit, signal, effect, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';
import { User } from '../../../../../../interfaces/admin-dashboard';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
  selector: 'app-user-table',
  standalone: true,
  imports: [CommonModule, FormsModule, SelectModule, ConfirmDialogModule],
  providers: [ConfirmationService],
  templateUrl: './user-table.html',
  styleUrl: './user-table.scss',
})
export class UserTable implements OnInit {
  private adminService = inject(AdminDashboardService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  // --- Change Role State ---
  showRoleModal = signal<boolean>(false);
  selectedUserForRole = signal<User | null>(null);
  newRole = signal<string>('');
  isUpdatingRole = signal<boolean>(false);
  availableRoles = [
    { label: 'Student', value: 'Student' },
    { label: 'Doctor', value: 'Doctor' },
    { label: 'Admin', value: 'Admin' }
  ];

  // Inputs for filtering
  searchTerm = input<string>('');
  roleFilter = input<string>('All');
  statusFilter = input<string>('All');

  allLoadedUsers = signal<User[]>([]); // الداتا الأساسية من السيرفر
  totalUsers = signal<number>(0);
  currentPage = signal<number>(1);
  pageSize = signal<number>(10);
  isLoading = signal<boolean>(true);

  // لفتح وقفل قائمة الـ Actions
  activeActionMenu = signal<string | null>(null);

  // تقارير الطلاب
  showReportModal = signal<boolean>(false);
  selectedStudentReport = signal<any>(null);
  isLoadingReport = signal<boolean>(false);

  // Computed Signal: بيتحدث لحظياً وبدون السيرفر لما أي فلتر يتغير
  users = computed(() => {
    let list = this.allLoadedUsers();

    // 1. فلترة البحث
    const term = (this.searchTerm() || '').toLowerCase().trim();
    if (term) {
      list = list.filter(u =>
        (u.fullName?.toLowerCase() || '').includes(term) ||
        (u.email?.toLowerCase() || '').includes(term) ||
        (u.userId?.toLowerCase() || '').includes(term)
      );
    }

    // 2. فلترة الأدوار
    const selectedRole = (this.roleFilter() || 'All').toLowerCase().trim();
    if (selectedRole !== 'all') {
      list = list.filter(u => {
        if (!u.roles || !Array.isArray(u.roles)) return false;
        return u.roles.some(r => {
          const normalizedRole = r.toLowerCase().replace(/_/g, '').replace(/\s/g, '');
          const normalizedTarget = selectedRole.replace(/_/g, '').replace(/\s/g, '');
          return normalizedRole === normalizedTarget;
        });
      });
    }

    // 3. فلترة الحالة
    const status = (this.statusFilter() || 'All').toLowerCase().trim();
    if (status !== 'all') {
      const isEnabled = status === 'active';
      list = list.filter(u => u.isActivated === isEnabled);
    }

    return list;
  });

  constructor() { }

  t(key: string): string {
    return this.adminService.translate(key);
  }

  ngOnInit() {
    this.fetchUsers();
  }

  // الدالة دي بتجيب الداتا الأساسية بس ومبتعملش فلترة
  fetchUsers() {
    this.isLoading.set(true);
    this.adminService.getAllUsers(this.currentPage(), this.pageSize(), undefined).subscribe({
      next: (res) => {
        this.allLoadedUsers.set(res.data?.items || []);
        this.totalUsers.set(res.data?.totalCount || this.allLoadedUsers().length);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching users:', err);
        this.isLoading.set(false);
      }
    });
  }

  getRoleClass(role: string): string {
    const roleMap: any = {
      'Admin': 'role-admin',
      'Super Admin': 'role-super-admin',
      'Doctor': 'role-doctor',
      'Student': 'role-student',
      'Parent': 'role-parent'
    };
    return roleMap[role] || 'role-student';
  }

  toggleActionMenu(userId: string, event: Event) {
    event.stopPropagation();
    if (this.activeActionMenu() === userId) {
      this.activeActionMenu.set(null);
    } else {
      this.activeActionMenu.set(userId);
    }
  }

  toggleUserStatus(user: User) {
    const newState = !user.isActivated;
    this.adminService.toggleUserStatus(user.userId, newState).subscribe({
      next: () => {
        // تحديث الحالة محلياً في الداتا الأساسية
        this.allLoadedUsers.update(allUsers =>
          allUsers.map(u => u.userId === user.userId ? { ...u, isActivated: newState } : u)
        );
        this.activeActionMenu.set(null); // قفل المنيو بعد التعديل
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Success', 
          detail: `User ${user.fullName} has been ${newState ? 'enabled' : 'disabled'}` 
        });
      },
      error: (err) => {
        console.error('Error toggling status:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update user status' });
      }
    });
  }

  deleteUser(user: User) {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete user ${user.fullName}? This action cannot be undone.`,
      header: 'Delete Confirmation',
      icon: 'bi bi-exclamation-triangle-fill',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-text',
      accept: () => {
        this.adminService.deleteUser(user.userId).subscribe({
          next: () => {
            // مسح اليوزر من اللستة محلياً
            this.allLoadedUsers.update(allUsers => 
              allUsers.filter(u => u.userId !== user.userId)
            );
            this.totalUsers.update(total => total - 1);
            this.activeActionMenu.set(null);
            this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'User has been deleted successfully' });
          },
          error: (err) => {
            console.error('Error deleting user:', err);
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to delete user' });
          }
        });
      }
    });
  }

  isStudent(user: User): boolean {
    return user.roles && user.roles.some(r => r.toUpperCase() === 'STUDENT');
  }

  viewReport(user: User) {
    // التحقق من أن المستخدم طالب بطريقة غير حساسة لحالة الأحرف
    const isStudent = user.roles.some(r => r.toUpperCase() === 'STUDENT');

    if (!isStudent) {
      this.messageService.add({ severity: 'info', summary: 'Info', detail: 'Reports are only available for Students' });
      return;
    }

    this.isLoadingReport.set(true);
    this.showReportModal.set(true);
    this.activeActionMenu.set(null);

    this.adminService.getStudentReport(user.userId).subscribe({
      next: (res) => {
        // دمج بيانات اليوزر الأساسية مع بيانات التقرير
        const reportData = res.data || res;
        this.selectedStudentReport.set({
          ...user,         // الاسم والإيميل من الجدول
          ...reportData    // الـ GPA والكورسات من الـ API
        });
        this.isLoadingReport.set(false);
      },
      error: (err) => {
        console.error('Error fetching report:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load student report' });
        this.isLoadingReport.set(false);
        this.showReportModal.set(false);
      }
    });
  }

  closeReportModal() {
    this.showReportModal.set(false);
    this.selectedStudentReport.set(null);
  }

  printReport() {
    window.print();
  }

  onPageChange(page: number) {
    this.currentPage.set(page);
    this.fetchUsers();
  }

  // --- Role Change Methods ---
  openChangeRoleModal(user: User) {
    this.selectedUserForRole.set(user);
    this.newRole.set(user.roles[0]); // Default to current role
    this.showRoleModal.set(true);
    this.activeActionMenu.set(null);
  }

  closeRoleModal() {
    this.showRoleModal.set(false);
    this.selectedUserForRole.set(null);
    this.newRole.set('');
  }

  confirmRoleChange() {
    const user = this.selectedUserForRole();
    const role = this.newRole();

    if (user && role) {
      this.isUpdatingRole.set(true);
      this.adminService.changeUserRole(user.userId, role).subscribe({
        next: () => {
          // تحديث الداتا محلياً
          this.allLoadedUsers.update(users => 
            users.map(u => u.userId === user.userId ? { ...u, roles: [role] } : u)
          );
          
          this.messageService.add({
            severity: 'success',
            summary: 'Role Updated',
            detail: `User ${user.fullName} is now a ${role}`
          });
          
          this.isUpdatingRole.set(false);
          this.closeRoleModal();
        },
        error: (err) => {
          console.error('Error changing role:', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Update Failed',
            detail: 'Could not change user role. Make sure you have SuperAdmin permissions.'
          });
          this.isUpdatingRole.set(false);
        }
      });
    }
  }
}
