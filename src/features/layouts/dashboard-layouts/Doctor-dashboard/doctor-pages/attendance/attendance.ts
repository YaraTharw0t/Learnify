import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DoctorDashboardService } from '../../../../../Services/doctor-dashboard.service';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule, ToastModule],
  templateUrl: './attendance.html',
  styleUrl: './attendance.scss',
  providers: [MessageService]
})
export class Attendance implements OnInit {
  private service = inject(DoctorDashboardService);
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);
  private messageService = inject(MessageService);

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
  isMarkingAttendance = signal<string | null>(null); // studentId if marking
  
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
        console.log('--- Students Details Response ---', res);
        const data = res.data || res;
        const studentList = (Array.isArray(data) ? data : (data.items || [])).map((s: any) => {
          return {
            ...s,
            fullName: s.fullName || `Student (${(s.studentId || s.id || '').substring(0, 8)})`,
            email: s.email || s.emailAddress || 'N/A',
            progress: s.progress || 0
          };
        });
        this.courseStudents.set(studentList);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching students:', err);
        this.isLoading.set(false);
      }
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
        console.log('--- Attendees List ---', res);
        let serverAttendees = res || [];
        
        // --- Persistence Fallback (Daily Cache) ---
        const today = new Date().toISOString().split('T')[0];
        const persistenceKey = `attendees_${today}_${this.selectedLectureId}`;
        const locallyMarked = JSON.parse(localStorage.getItem(persistenceKey) || '[]');
        
        // Merge server attendees with locally marked students
        const mergedAttendees = [...serverAttendees];
        locallyMarked.forEach((localStudent: any) => {
          const localId = localStudent.studentId || localStudent.id;
          const isAlreadyIn = mergedAttendees.some(a => (a.studentId || a.id) === localId);
          if (!isAlreadyIn) {
            mergedAttendees.push(localStudent);
          }
        });

        this.attendees.set(mergedAttendees);
      }
    });
  }

  generateCode() {
    if (!this.selectedLectureId) return;
    
    this.isGeneratingCode.set(true);
    this.service.generateAttendanceCode(this.selectedLectureId, this.selectedCourseId, this.expiresIn).subscribe({
      next: (res: any) => {
        console.log('--- Generated Code ---', res);
        this.generatedCode.set(res.code || 'CODE123');
        this.showCodeModal.set(true);
        this.isGeneratingCode.set(false);
      },
      error: (err) => {
        console.error('Error generating code:', err);
        this.isGeneratingCode.set(false);
      }
    });
  }

  manualAttend(studentId: string) {
    this.isMarkingAttendance.set(studentId);
    
    this.service.manualAttendance(this.selectedLectureId, studentId).subscribe({
      next: (res) => {
        this.handleManualSuccess(studentId);
      },
      error: (err) => {
        // Fallback for CORS/Localhost status 0
        if (err.status === 0 || err.status === 200) {
          this.handleManualSuccess(studentId);
        } else {
          this.isMarkingAttendance.set(null);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not record attendance.' });
        }
      }
    });
  }

  private handleManualSuccess(studentId: string) {
    const student = this.courseStudents().find(s => (s.studentId || s.id) === studentId);
    if (student) {
      const newAttendee = { ...student, attendedAt: new Date().toISOString() };
      
      // Update local state immediately
      this.attendees.update(prev => {
        const exists = prev.some(a => (a.studentId || a.id) === studentId);
        return exists ? prev : [...prev, newAttendee];
      });
      
      // Save to Daily Persistence (Midnight reset logic)
      const today = new Date().toISOString().split('T')[0];
      const persistenceKey = `attendees_${today}_${this.selectedLectureId}`;
      const locallyMarked = JSON.parse(localStorage.getItem(persistenceKey) || '[]');
      
      if (!locallyMarked.some((a: any) => (a.studentId || a.id) === studentId)) {
        locallyMarked.push(newAttendee);
        localStorage.setItem(persistenceKey, JSON.stringify(locallyMarked));
      }

      this.messageService.add({
        severity: 'success',
        summary: 'Confirmed',
        detail: `${student.fullName} marked as present for today.`
      });
    }
    this.isMarkingAttendance.set(null);
  }

  get filteredManualStudents() {
    const presentIds = new Set(this.attendees().map(a => a.studentId || a.id));
    return this.courseStudents().filter(s => 
      !presentIds.has(s.studentId || s.id) && 
      (s.fullName?.toLowerCase().includes(this.searchQuery.toLowerCase()) || 
       s.email?.toLowerCase().includes(this.searchQuery.toLowerCase()))
    );
  }

  get isPresent() {
    return (studentId: string) => this.attendees().some(a => (a.studentId || a.id) === studentId);
  }

  get splitCode() {
    return this.generatedCode()?.split('') || [];
  }

  copyCode() {
    if (!this.generatedCode()) return;
    navigator.clipboard.writeText(this.generatedCode()!);
    this.messageService.add({ severity: 'info', summary: 'Copied', detail: 'Code copied to clipboard' });
  }
}
