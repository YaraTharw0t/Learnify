import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DoctorDashboardService } from '../../../../../Services/doctor-dashboard.service';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-grades',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './grades.html',
  styleUrl: './grades.scss',
})
export class Grades implements OnInit {
  public service = inject(DoctorDashboardService);
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);

  selectedCourseId: string = '477860b3-5384-471f-92cc-6cd19d1ca877'; // Default for testing
  students = signal<any[]>([]);
  courses = signal<any[]>([]);
  isLoading = signal(true);
  showSuccessToast = signal<boolean>(false);
  successStates: { [key: string]: boolean } = {};

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchCourses();
      this.fetchStudents();
    }
  }

  fetchCourses() {
    this.service.getDoctorCourses().subscribe({
      next: (res: any) => {
        const stats = res.data || res;
        this.courses.set(stats.courses || []);
        if (this.courses().length > 0 && !this.selectedCourseId) {
          this.selectedCourseId = this.courses()[0].courseId;
          this.fetchStudents();
        }
      },
      error: (err) => console.error('Error fetching courses:', err)
    });
  }

  onCourseChange() {
    this.fetchStudents();
  }

  calculateStatus(total: number): string {
    if (total === 0) return 'Pending';
    return total >= 50 ? 'Passed' : 'Failed';
  }

  getStudentStatus(student: any): string {
    return this.calculateStatus(student.totalGrade);
  }

  fetchStudents() {
    this.isLoading.set(true);
    forkJoin({
      details: this.service.getCourseStudentsDetails(this.selectedCourseId).pipe(catchError(() => of([]))),
      grades: this.service.getCourseGrades(this.selectedCourseId).pipe(catchError(() => of([])))
    }).subscribe({
      next: (res: any) => {
        const studentDetails = Array.isArray(res.details) ? res.details : (res.details?.data || []);
        const studentGrades = Array.isArray(res.grades) ? res.grades : (res.grades?.data || res.grades?.items || []);
        
        const mapped = studentDetails.map((detail: any) => {
          const studentId = detail.id || detail.studentId || detail.userId;
          const gradeEntry = studentGrades.find((g: any) => (g.id === studentId || g.studentId === studentId));
          
          const mGrade = gradeEntry?.grades?.midterm || 0;
          const fGrade = gradeEntry?.grades?.final || 0;
          const total = gradeEntry?.grades?.total || (mGrade + fGrade);

          return {
            id: studentId,
            fullName: detail.fullName || detail.name || `Student (${studentId.substring(0, 5)})`,
            midtermGrade: mGrade,
            finalGrade: fGrade,
            totalGrade: total,
            status: this.calculateStatus(total)
          };
        });

        this.students.set(mapped);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching students data:', err);
        this.isLoading.set(false);
      }
    });
  }

  saveMidtermGrade(studentId: string, score: number) {
    this.service.updateMidtermGrade(this.selectedCourseId, studentId, score).subscribe({
      next: () => {
        this.successStates[studentId + '_midterm'] = true;
        setTimeout(() => this.successStates[studentId + '_midterm'] = false, 2000);
        
        const list = this.students();
        const s = list.find(st => st.id === studentId);
        if (s) {
          s.midtermGrade = score;
          s.totalGrade = s.midtermGrade + s.finalGrade;
        }
      }
    });
  }

  saveFinalGrade(studentId: string, score: number) {
    this.service.updateFinalGrade(this.selectedCourseId, studentId, score).subscribe({
      next: () => {
        this.successStates[studentId + '_final'] = true;
        setTimeout(() => this.successStates[studentId + '_final'] = false, 2000);

        const list = this.students();
        const s = list.find(st => st.id === studentId);
        if (s) {
          s.finalGrade = score;
          s.totalGrade = s.midtermGrade + s.finalGrade;
        }
      }
    });
  }

  saveAllGrades() {
    this.isLoading.set(true);
    const students = this.students();
    let completed = 0;
    let successful = 0;
    let total = students.length * 2;

    students.forEach(s => {
      this.service.updateMidtermGrade(this.selectedCourseId, s.id, Number(s.midtermGrade)).subscribe({
        next: () => { successful++; completed++; this.checkBulkComplete(completed, successful, total); },
        error: () => { completed++; this.checkBulkComplete(completed, successful, total); }
      });
      this.service.updateFinalGrade(this.selectedCourseId, s.id, Number(s.finalGrade)).subscribe({
        next: () => { successful++; completed++; this.checkBulkComplete(completed, successful, total); },
        error: () => { completed++; this.checkBulkComplete(completed, successful, total); }
      });
    });
  }

  private checkBulkComplete(current: number, success: number, total: number) {
    if (current >= total) {
      this.isLoading.set(false);
      if (success === total) {
        this.showSuccessToast.set(true);
        setTimeout(() => this.showSuccessToast.set(false), 4000);
      } else {
        alert(`Grading completed with issues. ${success}/${total} updates succeeded.`);
      }
      this.fetchStudents();
    }
  }

  messageStudent(student: any) {
    this.router.navigate(['/Doctor-dashboard/messages'], { queryParams: { studentId: student.id } });
  }
}
