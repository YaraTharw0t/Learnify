import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';

@Component({
  selector: 'app-enrollment-chart',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './enrollment-chart.html',
  styleUrl: './enrollment-chart.scss',
})
export class EnrollmentChart implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private adminService = inject(AdminDashboardService);
  isBrowser = signal<boolean>(false);

  t(key: string): string {
    return this.adminService.translate(key);
  }

  activeTab = signal<'MONTHLY' | 'SEMESTER'>('SEMESTER');
  isLoading = signal<boolean>(true);

  // بيانات التشارت
  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#f8fafc',
        bodyColor: '#f8fafc',
        padding: 12,
        cornerRadius: 8,
        displayColors: false
      }
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: true, color: 'rgba(255, 255, 255, 0.1)' },
        ticks: { 
          color: typeof window !== 'undefined' && localStorage.getItem('theme') === 'dark' ? '#f8fafc' : '#64748b', 
          font: { size: 12 } 
        }
      },
      y: {
        beginAtZero: true,
        border: { display: true, color: 'rgba(255, 255, 255, 0.1)' },
        grid: { 
          color: 'rgba(255, 255, 255, 0.05)',
          drawTicks: true
        },
        suggestedMax: 10,
        ticks: { 
          color: typeof window !== 'undefined' && localStorage.getItem('theme') === 'dark' ? '#f8fafc' : '#64748b', 
          font: { size: 12 },
          precision: 0
        }
      }
    }
  };

  public barChartType: ChartType = 'line'; // تحويل لنوع "خطي" بناءً على طلب المستخدم
  public barChartData: ChartData<'line'> = {
    labels: [],
    datasets: [{
      data: [],
      borderColor: '#4f46e5',
      backgroundColor: 'rgba(79, 70, 229, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 6,
      pointHoverRadius: 8,
      pointBackgroundColor: '#4f46e5',
    }]
  };

  private rawData: any = null;

  ngOnInit() {
    this.isBrowser.set(isPlatformBrowser(this.platformId));
    if (this.isBrowser()) {
      this.loadData();
    }
  }

  loadData() {
    this.isLoading.set(true);
    this.adminService.getAdminReporting().subscribe({
      next: (res: any) => {
        // بنحاول نجيب الداتا سواء كانت في .data أو في الـ response نفسه
        this.rawData = res?.data || res;
        console.log('EnrollmentChart Data:', this.rawData); // للـ Debugging
        
        this.updateChart();
        this.isLoading.set(false);
      },
      error: (err: any) => {
        console.error('Error loading chart data:', err);
        this.isLoading.set(false);
      }
    });
  }

  setTab(tab: 'MONTHLY' | 'SEMESTER') {
    this.activeTab.set(tab);
    this.updateChart();
  }

  private updateChart() {
    if (!this.rawData) return;

    let labels: string[] = [];
    let dataValues: number[] = [];
    let labelText = '';
    let color = '#4f46e5';

    if (this.activeTab() === 'SEMESTER') {
      const topCourses = (this.rawData.topCoursesByEnrollment || []).slice(0, 10);

      labels = topCourses.length > 0 
        ? topCourses.map((c: any) => c.courseName || 'كورس غير معروف')
        : ['لا يوجد بيانات'];
      
      dataValues = topCourses.length > 0 
        ? topCourses.map((c: any) => c.enrolledStudents || 0)
        : [0];
      
      labelText = this.t('enrolled_students');
      color = '#4f46e5';
    } else {
      const lowAttendance = (this.rawData.lowestAttendanceCourses || []).slice(0, 10);

      labels = lowAttendance.length > 0
        ? lowAttendance.map((c: any) => c.courseName || this.t('unknown_course'))
        : [this.t('no_data')];
      
      dataValues = lowAttendance.length > 0
        ? lowAttendance.map((c: any) => c.attendancePercentage || 0)
        : [0];
      
      labelText = this.t('attendance_percentage');
      color = '#f43f5e';
    }

    this.barChartData = {
      labels: labels,
      datasets: [{
        label: labelText,
        data: dataValues,
        borderColor: color,
        backgroundColor: color + '22',
        fill: true,
        tension: 0.4,
        pointRadius: 6,
        pointHoverRadius: 8,
        pointBackgroundColor: color,
        borderWidth: 3
      }]
    };
  }
}
