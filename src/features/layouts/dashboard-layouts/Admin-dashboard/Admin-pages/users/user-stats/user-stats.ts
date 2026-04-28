import { Component, inject } from '@angular/core';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';

@Component({
  selector: 'app-user-stats',
  imports: [],
  templateUrl: './user-stats.html',
  styleUrl: './user-stats.scss',
})
export class UserStats {
  private adminService = inject(AdminDashboardService);

  t(key: string): string {
    return this.adminService.translate(key);
  }
}
