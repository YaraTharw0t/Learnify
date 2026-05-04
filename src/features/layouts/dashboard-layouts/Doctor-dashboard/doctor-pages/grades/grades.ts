import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DoctorDashboardService } from '../../../../../Services/doctor-dashboard.service';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-grades',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './grades.html',
  styleUrl: './grades.scss',
})
export class Grades implements OnInit {
  public service = inject(DoctorDashboardService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  messageStudent(student: any) {
    this.router.navigate(['/Doctor-dashboard/messages'], { 
      queryParams: { 
        studentId: student.id,
        studentName: student.fullName
      } 
    });
  }

  courses = signal<any[]>([]);
  students = signal<any[]>([]);
  
  selectedCourseId: string = '';
  activeTab: 'general' | 'essays' = 'general';
  isLoading = signal<boolean>(false);
  isSaving = signal<boolean>(false);
  successStates: { [key: string]: boolean } = {};

  // Mock data for essays since we don't have a GET endpoint yet
  pendingEssays = signal<any[]>([
    { id: '1', studentName: 'Yara Tharwat', quizName: 'Midterm Quiz', question: 'Explain neural networks...', attemptId: 'att1', quizId: 'q1', questionId: 'ques1' },
    { id: '2', studentName: 'Noha Reda', quizName: 'Chapter 1 Quiz', question: 'Discuss bioethics...', attemptId: 'att2', quizId: 'q2', questionId: 'ques2' }
  ]);

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.fetchCourses();
    }
  }
  
  setTab(tab: 'general' | 'essays') {
    this.activeTab = tab;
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
      this.students.set([]);
      return;
    }
    this.fetchStudents();
  }

  fetchStudents() {
    this.isLoading.set(true);
    this.service.getCourseStudents(this.selectedCourseId).subscribe({
      next: (res: any) => {
        console.log('--- GRADES API RESPONSE ---', res);
        const data = res.data || res;
        const items = (data.items || data || []).map((s: any) => ({
          ...s,
          fullName: s.name || 'Student ' + s.id?.substring(0, 5),
          midtermGrade: s.grades?.midterm || 0,
          finalGrade: s.grades?.final || 0,
          attendanceGrade: s.grades?.attendance || 0,
          quizGrade: s.grades?.quiz || 0,
          totalGrade: s.grades?.total || 0
        }));
        this.students.set(items);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching students:', err);
        this.students.set([]);
        this.isLoading.set(false);
      }
    });
  }

  saveMidtermGrade(studentId: string, score: any) {
    if (score === null || score === undefined) return;
    this.service.updateMidtermGrade(this.selectedCourseId, studentId, Number(score)).subscribe({
      next: () => {
        this.successStates[studentId + '_midterm'] = true;
        setTimeout(() => this.successStates[studentId + '_midterm'] = false, 2000);
      },
      error: (err) => console.error('Error saving midterm grade:', err)
    });
  }

  saveFinalGrade(studentId: string, score: any) {
    if (score === null || score === undefined) return;
    this.service.updateFinalGrade(this.selectedCourseId, studentId, Number(score)).subscribe({
      next: () => {
        this.successStates[studentId + '_final'] = true;
        setTimeout(() => this.successStates[studentId + '_final'] = false, 2000);
      },
      error: (err) => console.error('Error saving final grade:', err)
    });
  }

  gradeEssay(essay: any, score: number) {
    this.service.gradeEssayAnswer(essay.quizId, essay.attemptId, essay.questionId, score).subscribe({
      next: () => {
        alert('Essay graded successfully!');
        this.pendingEssays.update(essays => essays.filter(e => e.id !== essay.id));
      },
      error: (err) => console.error('Error grading essay:', err)
    });
  }

  getStudentStatus(student: any): string {
    const isMidtermGraded = student.midtermGrade !== null && student.midtermGrade !== undefined;
    const isFinalGraded = student.finalGrade !== null && student.finalGrade !== undefined;
    
    if (isMidtermGraded || isFinalGraded) {
      return 'Partially Graded';
    }
    return 'Pending';
  }
}
