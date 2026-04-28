import { Component, EventEmitter, Output, inject } from '@angular/core';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';

@Component({
  selector: 'app-user-filters',
  standalone: true,
  imports: [],
  templateUrl: './user-filters.html',
  styleUrl: './user-filters.scss',
})
export class UserFilters {
  private adminService = inject(AdminDashboardService);
  @Output() search = new EventEmitter<string>();

  t(key: string): string {
    return this.adminService.translate(key);
  }
  @Output() roleChange = new EventEmitter<string>();
  @Output() statusChange = new EventEmitter<string>();

  onSearchChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    
    // إرسال مباشر للبحث (Instant client-side filter)
    this.search.emit(value);
  }

  resetFilters(searchInput: HTMLInputElement, roleSelect: HTMLSelectElement, statusSelect: HTMLSelectElement) {
    // 1. مسح المدخلات بصرياً
    searchInput.value = '';
    roleSelect.value = 'All';
    statusSelect.value = 'All';

    // 2. إبلاغ الـ Parent بالتغيير عشان الجدول يتحدث
    this.search.emit('');
    this.roleChange.emit('All');
    this.statusChange.emit('All');
  }

  onRoleChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.roleChange.emit(value);
  }

  onStatusChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.statusChange.emit(value);
  }
}
