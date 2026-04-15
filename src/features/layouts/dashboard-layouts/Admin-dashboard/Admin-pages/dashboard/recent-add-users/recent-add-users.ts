import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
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

  users = signal<User[]>([]);
  isLoading = signal<boolean>(true);
  isToggling = signal<string | null>(null); // UserId of the user being toggled

  ngOnInit() {
    this.fetchUsers();
  }

  fetchUsers() {
    this.isLoading.set(true);
    this.adminService.getAllUsers(1, 10).subscribe({
      next: (res) => {
        // بنعرض أول 5 أو 10 مستخدمين تم إضافتهم
        const items = res.data?.items || [];
        this.users.set(items.slice(0, 5));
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
