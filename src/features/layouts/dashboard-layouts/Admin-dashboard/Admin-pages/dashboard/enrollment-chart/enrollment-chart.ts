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
        border: { display: true, color: '#e2e8f0' },
        ticks: { color: '#64748b', font: { size: 12 } }
      },
      y: {
        beginAtZero: true,
        border: { display: true, color: '#e2e8f0' }, // إظهار الخط الرأسي الجانبي
        grid: { 
          color: 'rgba(226, 232, 240, 0.4)',
          drawTicks: true
        },
        suggestedMax: 10, // عشان ميبقاش شكل التشارت "مكسور" لو الأرقام صغيرة
        ticks: { 
          color: '#64748b', 
          font: { size: 12 },
          precision: 0 // عرض أرقام صحيحة فقط (عدد طلاب)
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

  /**
   * دالة ذكية لإيجاد القيمة المطلوبة حتى لو اختلف مسمى الحقل من الـ API
   */
  private getValueByPossibleKeys(obj: any, keys: string[]): number {
    if (!obj) return 0;
    
    // 1. بندور في الأسماء اللي إحنا عارفينها
    for (const key of keys) {
      if (obj[key] !== undefined && obj[key] !== null) {
        return obj[key];
      }
    }
    
    // 2. لو منفعش، بنعمل بحث ذكي عن أي حقل رقمي (مش ID أو Price)
    const numericKeys = Object.keys(obj).filter(k => 
      typeof obj[k] === 'number' && 
      !k.toLowerCase().includes('id') && 
      !k.toLowerCase().includes('price')
    );
    
    if (numericKeys.length > 0) {
      return obj[numericKeys[0]];
    }
    
    return 0;
  }

  private updateChart() {
    if (!this.rawData) return;

    // --- "قفل التناسق": لو السيرفر بيقول مفيش طلاب أصلاً، التشارت لازم يصفر نفسه عشان ميضللش اليوزر ---
    const totalStudentsSummary = this.getValueByPossibleKeys(this.rawData, ['totalStudents', 'studentsCount', 'allStudents']);
    
    // بناخد قرار التصفير لو إجمالي الطلاب 0 وإحنا في تاب الـ SEMESTER (الخاص بالتسجيلات)
    const shouldForceEmpty = this.activeTab() === 'SEMESTER' && totalStudentsSummary === 0;

    let labels: string[] = [];
    let dataValues: number[] = [];
    let labelText = '';
    let color = '#4f46e5';

    if (this.activeTab() === 'SEMESTER') {
      let topCourses = shouldForceEmpty ? [] : (this.rawData.topCoursesByEnrollment || []);
      topCourses = topCourses.slice(0, 3);

      labels = topCourses.length > 0 
        ? topCourses.map((c: any) => c.title || c.courseName || c.name || c.courseCode || 'كورس غير معروف')
        : ['لا يوجد بيانات'];
      
      dataValues = topCourses.length > 0 
        ? topCourses.map((c: any) => this.getValueByPossibleKeys(c, ['enrolledCount', 'enrollmentCount', 'studentCount', 'count']))
        : [0];
      
      labelText = 'عدد الطلاب المسجلين';
      color = '#4f46e5';
    } else {
      let lowAttendance = this.rawData.lowestAttendanceCourses || [];
      lowAttendance = lowAttendance.slice(0, 3);

      labels = lowAttendance.length > 0
        ? lowAttendance.map((c: any) => c.title || c.courseName || c.name || c.courseCode || 'كورس غير معروف')
        : ['لا يوجد بيانات'];
      
      dataValues = lowAttendance.length > 0
        ? lowAttendance.map((c: any) => this.getValueByPossibleKeys(c, ['attendancePercentage', 'attendanceRate', 'avgAttendance', 'attendance', 'percentage']))
        : [0];
      
      labelText = 'نسبة الحضور (%)';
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
