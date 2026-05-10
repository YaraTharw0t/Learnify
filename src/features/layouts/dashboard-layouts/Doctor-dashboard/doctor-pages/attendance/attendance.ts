import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DoctorDashboardService } from '../../../../../Services/doctor-dashboard.service';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './attendance.html',
  styleUrl: './attendance.scss',
})
export class Attendance implements OnInit {
  private service = inject(DoctorDashboardService);
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);

  messageStudent(student: any) {
    this.router.navigate(['/Doctor-dashboard/messages'], { 
      queryParams: { 
        studentId: student.studentId || student.id,
        studentName: student.fullName
      } 
    });
  }

  courses = signal<any[]>([]);
  lectures = signal<any[]>([]);
  attendees = signal<any[]>([]);
  courseStudents = signal<any[]>([]);
  
  selectedCourseId: string = '';
  selectedLectureId: string = '';
  activeTab: 'attendees' | 'manual' = 'attendees';
  searchQuery: string = '';
  
  isLoading = signal<boolean>(false);
  isGeneratingCode = signal<boolean>(false);
  generatedCode = signal<string | null>(null);
  showCodeModal = signal<boolean>(false);
  
  expiresIn = 30; // Default 30 minutes

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchCourses();
    }
  }

  fetchCourses() {
    this.isLoading.set(true);
    this.service.getDoctorCourses(1, 100).subscribe({
      next: (res: any) => {
        const data = res.data || res;
        this.courses.set(data.courses || []);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  onCourseChange() {
    if (!this.selectedCourseId) {
      this.lectures.set([]);
      return;
    }
    
    this.isLoading.set(true);
    this.service.getCourseLectures(this.selectedCourseId).subscribe({
      next: (res: any) => {
        this.lectures.set(res || []);
        this.fetchCourseStudents();
      },
      error: () => this.isLoading.set(false)
    });
  }

  fetchCourseStudents() {
    this.service.getCourseStudentsDetails(this.selectedCourseId).subscribe({
      next: (res: any) => {
        const data = res.data || res;
        const studentList = (Array.isArray(data) ? data : (data.items || [])).map((s: any) => ({
          ...s,
          fullName: s.fullName || `Student (${(s.studentId || s.id || '').substring(0, 8)})`
        }));
        this.courseStudents.set(studentList);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  onLectureChange() {
    if (!this.selectedLectureId) {
      this.attendees.set([]);
      return;
    }
    this.fetchAttendees();
  }

  fetchAttendees() {
    this.service.getLectureAttendees(this.selectedLectureId).subscribe({
      next: (res: any) => {
        this.attendees.set(res || []);
      }
    });
  }

  generateCode() {
    if (!this.selectedLectureId) return;
    
    this.isGeneratingCode.set(true);
    this.service.generateAttendanceCode(this.selectedLectureId, this.selectedCourseId, this.expiresIn).subscribe({
      next: (res: any) => {
        this.generatedCode.set(res.code || 'CODE123');
        this.showCodeModal.set(true);
        this.isGeneratingCode.set(false);
      },
      error: () => this.isGeneratingCode.set(false)
    });
  }

  manualAttend(studentId: string) {
    this.service.manualAttendance(this.selectedLectureId, studentId).subscribe({
      next: () => {
        this.fetchAttendees(); // Refresh the present list
      },
      error: (err) => console.error('Error in manual attendance:', err)
    });
  }

  get filteredManualStudents() {
    const presentIds = new Set(this.attendees().map(a => a.studentId));
    return this.courseStudents().filter(s => 
      !presentIds.has(s.studentId) && 
      (s.fullName?.toLowerCase().includes(this.searchQuery.toLowerCase()) || 
       s.email?.toLowerCase().includes(this.searchQuery.toLowerCase()))
    );
  }

  get isPresent() {
    return (studentId: string) => this.attendees().some(a => a.studentId === studentId);
  }

  get splitCode() {
    return this.generatedCode()?.split('') || [];
  }

  copyCode() {
    if (!this.generatedCode()) return;
    navigator.clipboard.writeText(this.generatedCode()!);
    // Maybe show a toast or something, but let's keep it simple
  }
}
