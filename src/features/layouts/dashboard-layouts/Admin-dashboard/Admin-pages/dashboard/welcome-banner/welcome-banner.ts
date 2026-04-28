import { Component, OnInit, inject, PLATFORM_ID, signal } from '@angular/core';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-welcome-banner',
  imports: [],
  templateUrl: './welcome-banner.html',
  styleUrl: './welcome-banner.scss',
})
export class WelcomeBanner implements OnInit {
  private adminService = inject(AdminDashboardService);
  state = signal<'loading' | 'empty' | 'default' | 'warning'>('loading');

  t(key: string): string {
    return this.adminService.translate(key);
  }
  
  private platformId = inject(PLATFORM_ID);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        this.state.set('default');
      }, 2000);
    }
  }

  downloadReport() {
    this.adminService.getAdminReporting().subscribe({
      next: (res) => {
        const data = res.data;
        if (!data) return;

        // تحويل البيانات لـ CSV بسيط
        let csvContent = "Metric,Value\n";
        csvContent += `Total Students,${data.totalStudents || 0}\n`;
        csvContent += `Total Doctors,${data.totalDoctors || 0}\n`;
        csvContent += `Total Courses,${data.totalCourses || 0}\n`;
        csvContent += `Attendance Avg,${data.systemAttendanceAverage || 0}%\n`;
        
        // إنشاء رابط تحميل
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `Learnify_Report_${new Date().toLocaleDateString()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      },
      error: (err) => console.error('Report failed', err)
    });
  }
}
