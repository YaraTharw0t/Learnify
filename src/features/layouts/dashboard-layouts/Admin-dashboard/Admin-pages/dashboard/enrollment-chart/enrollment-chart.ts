import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';
import { AdminDashboardService } from '../../../../../../Services/admin-dashboard.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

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
          font: { size: 10 },
          maxRotation: 0,
          minRotation: 0,
          // Truncate long course names to prevent overflow
          callback: function(value: any, index: number) {
            const label = (this as any).getLabelForValue(index);
            if (typeof label === 'string' && label.length > 12) {
              return label.substring(0, 12) + '…';
            }
            return label;
          }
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

  public barChartType: ChartType = 'bar'; // غيرته لـ bar عشان لو الكورسات كتير يبقى شكلها أحسن
  public barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [{
      data: [],
      borderColor: '#4f46e5',
      backgroundColor: 'rgba(79, 70, 229, 0.8)',
      borderWidth: 1,
      borderRadius: 4
    }]
  };

  private rawData: any = null;
  private allCourses: any[] = [];

  ngOnInit() {
    this.isBrowser.set(isPlatformBrowser(this.platformId));
    if (this.isBrowser()) {
      this.loadData();
    }
  }

  loadData() {
    this.isLoading.set(true);
    
    // Fetch both reporting and all courses to ensure accurate data
    forkJoin({
      reporting: this.adminService.getAdminReporting(true).pipe(catchError(() => of(null))),
      courses: this.adminService.getAllCourses().pipe(catchError(() => of([])))
    }).subscribe({
      next: (results) => {
        const reportingRes: any = results.reporting;
        this.rawData = reportingRes?.data || reportingRes || {};
        
        const coursesRes: any = results.courses;
        const coursesData = coursesRes?.data || coursesRes;
        
        if (coursesData && Array.isArray(coursesData.courses)) {
          this.allCourses = coursesData.courses;
        } else if (Array.isArray(coursesData)) {
          this.allCourses = coursesData;
        } else if (coursesData && Array.isArray(coursesData.items)) {
          this.allCourses = coursesData.items;
        } else {
          this.allCourses = [];
        }
        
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
    let labels: string[] = [];
    let dataValues: number[] = [];
    let labelText = '';
    let color = '#4f46e5';

    if (this.activeTab() === 'SEMESTER') {
      const courses = this.allCourses || [];

      labels = courses.length > 0 
        ? courses.map((c: any) => c.name || this.t('unknown_course'))
        : [this.t('no_data_available')];
      
      dataValues = courses.length > 0 
        ? courses.map((c: any) => c.enrolledStudentsCount || c.enrolledCount || 0)
        : [0];
      
      labelText = this.t('enrolled_students');
      color = '#4f46e5';
    } else {
      const lowAttendance = (this.rawData?.lowestAttendanceCourses || []).slice(0, 10);

      labels = lowAttendance.length > 0
        ? lowAttendance.map((c: any) => c.courseName || this.t('unknown_course'))
        : [this.t('no_absences')];
      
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
        backgroundColor: color + '80', // Hex + alpha for 50% opacity
        borderWidth: 1,
        borderRadius: 4
      }]
    };
  }
}
