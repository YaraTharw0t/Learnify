import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';
import { User } from '../../../../../../interfaces/admin-dashboard';

@Component({
  selector: 'app-recent-add-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recent-add-users.html',
  styleUrl: './recent-add-users.scss',
})
export class RecentAddUsers implements OnInit {
  private adminService = inject(AdminDashboardService);
  private platformId = inject(PLATFORM_ID);

  users = signal<User[]>([]);
  isLoading = signal<boolean>(true);
  isToggling = signal<string | null>(null); // UserId of the user being toggled

  t(key: string): string {
    return this.adminService.translate(key);
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchUsers();
    }
  }

  fetchUsers() {
    this.isLoading.set(true);
    this.adminService.getAllUsers(1, 10).subscribe({
      next: (res) => {
        // بنرتب المستخدمين حسب تاريخ الإضافة (من الأحدث للأقدم) عشان نعرض بس "أحدث المنضمين"
        const items = res.data?.items || [];
        const sortedItems = [...items].sort((a, b) => {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA;
        });

        const cleanedItems = sortedItems.map(user => ({
          ...user,
          fullName: user.fullName?.trim() || user.email?.split('@')[0] || 'New Member'
        }));

        this.users.set(cleanedItems.slice(0, 5));
        this.isLoading.set(false);
      },
      error: (err: any) => {
        console.error('Error fetching recent users:', err);
        this.isLoading.set(false);
      }
    });
  }

  toggleStatus(event: Event, userId: string) {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    // Optimistic Update: بنغير الحالة محلياً فوراً عشان نحسن الـ UX
    const currentUsers = this.users();
    const updatedUsers = currentUsers.map(u => 
      u.userId === userId ? { ...u, isActivated: !u.isActivated } : u
    );
    this.users.set(updatedUsers);

    // بنحدد الحالة الجديدة اللي المفروض تتبعت للـ API
    const newUserState = updatedUsers.find(u => u.userId === userId)?.isActivated ?? false;

    this.isToggling.set(userId);
    this.adminService.toggleUserStatus(userId, newUserState).subscribe({
      next: () => {
        // مش محتاجين نعمل fetchUsers تاني ونرعش الصفحة
        // الحالة اتغيرت خلاص والـ API أكد ده
        this.isToggling.set(null);
      },
      error: (err: any) => {
        console.error('Error toggling user status:', err);
        // التراجع في حالة الفشل (Rollback)
        this.users.set(currentUsers); 
        this.isToggling.set(null);
      }
    });
  }

  getRoleClass(roles: string[]): string {
    if (roles.includes('Admin')) return 'role-admin';
    if (roles.includes('Doctor')) return 'role-doctor';
    return 'role-student';
  }
}
