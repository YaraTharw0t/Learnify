import { Component, OnInit, inject, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { DoctorDashboardService } from '../../../../../Services/doctor-dashboard.service';
import { FormsModule } from '@angular/forms';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
  selector: 'app-quizzes',
  standalone: true,
  imports: [CommonModule, FormsModule, ToastModule, ConfirmDialogModule],
  providers: [MessageService, ConfirmationService],
  templateUrl: './quizzes.html',
  styleUrl: './quizzes.scss',
})
export class Quizzes implements OnInit {
  public service = inject(DoctorDashboardService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private platformId = inject(PLATFORM_ID);

  courses = signal<any[]>([]);
  lectures = signal<any[]>([]);
  
  selectedCourseId: string = '';
  selectedLectureId: string = '';
  
  isLoading = signal<boolean>(false);
  isSaving = signal<boolean>(false);
  activeQuizId: string | null = null;

  get hasNewQuestions(): boolean {
    return this.quizData.questions.some(q => !q.isExisting);
  }

  get quizStatusMessage(): string {
    return this.activeQuizId 
      ? 'Edit existing quiz settings.' 
      : 'Set the base rules for this lecture\'s assessment.';
  }

  get saveButtonText(): string {
    if (this.isSaving()) return 'Saving...';
    return this.activeQuizId ? 'Upload New Questions' : 'Publish Quiz';
  }

  // Quiz Form Data
  quizData = {
    timeLimitInMinutes: 60,
    maxAttempts: 3,
    questions: [] as any[]
  };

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
      this.selectedLectureId = '';
      return;
    }
    this.fetchLectures();
  }

  fetchLectures() {
    this.isLoading.set(true);
    this.service.getCourseLectures(this.selectedCourseId).subscribe({
      next: (res: any) => {
        const data = res.data || res || [];
        const items = Array.isArray(data) ? data : (data.items || []);
        this.lectures.set(items);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching lectures:', err);
        this.lectures.set([]);
        this.isLoading.set(false);
      }
    });
  }

  onLectureChange() {
    if (!this.selectedLectureId) {
      this.activeQuizId = null;
      this.resetQuizData();
      return;
    }
    this.fetchQuiz();
  }

  resetQuizData() {
    this.quizData = {
      timeLimitInMinutes: 60,
      maxAttempts: 3,
      questions: []
    };
  }

  fetchQuiz() {
    this.isLoading.set(true);
    this.service.getQuizForLecture(this.selectedLectureId).subscribe({
      next: (res: any) => {
        console.log('🔍 [DOCTOR] Initial Quiz Fetch:', res);
        const data = res.data || res;
        
        // If the initial fetch already has questions, use it directly
        if (data && data.questions && data.questions.length > 0) {
          console.log('✅ [DOCTOR] Using questions from initial fetch');
          this.mapQuizData(data);
          this.isLoading.set(false);
          return;
        }

        if (data && (data.id || data.quizId)) {
          const quizId = data.id || data.quizId;
          this.activeQuizId = quizId;
          
          // Try to fetch full details, but if it fails (404), fallback to initial data
          this.service.getQuizDetails(quizId).subscribe({
            next: (fullQuiz: any) => {
              console.log('✅ [DOCTOR] Full Quiz Details fetched:', fullQuiz);
              this.mapQuizData(fullQuiz.data || fullQuiz);
              this.isLoading.set(false);
            },
            error: (err) => {
              console.warn('⚠️ [DOCTOR] Admin Quiz Details 404 or Error, falling back to initial data:', err);
              this.mapQuizData(data); // Use what we got from the first call
              this.isLoading.set(false);
            }
          });
        } else {
          console.log('ℹ️ [DOCTOR] No existing quiz found for this lecture.');
          this.activeQuizId = null;
          this.resetQuizData();
          this.isLoading.set(false);
        }
      },
      error: (err) => {
        console.error('❌ [DOCTOR] Error fetching quiz:', err);
        this.activeQuizId = null;
        this.resetQuizData();
        this.isLoading.set(false);
      }
    });
  }

  mapQuizData(data: any) {
    this.activeQuizId = data.id || data.quizId;
    this.quizData = {
      timeLimitInMinutes: data.timeLimitInMinutes || 60,
      maxAttempts: data.maxAttempts || 3,
      questions: (data.questions || []).map((q: any) => ({
        ...q,
        type: q.type === 'MCQ' || q.type === 0 ? 'multiple-choice' : (q.type === 'TrueFalse' || q.type === 1 ? 'true-false' : 'essay'),
        options: q.options ? q.options.map((opt: any) => ({
          id: opt.id || opt.Id || null,
          text: opt.text || opt.Text || (typeof opt === 'string' ? opt : '')
        })) : [{id:null, text:''}, {id:null, text:''}, {id:null, text:''}, {id:null, text:''}],
        correctOption: q.options ? q.options.findIndex((opt: any) => opt.isCorrect) : (q.correctAnswer === 'True' ? 0 : 1),
        isExisting: true
      }))
    };
  }

  addQuestion() {
    this.quizData.questions.push({
      text: '',
      type: 'multiple-choice',
      options: [{id:null, text:''}, {id:null, text:''}, {id:null, text:''}, {id:null, text:''}],
      correctOption: 0,
      points: 5,
      isExisting: false
    });
  }

  removeQuestion(index: number) {
    const question = this.quizData.questions[index];
    if (question.isExisting && question.id) {
      this.confirmationService.confirm({
        message: 'Are you sure you want to delete this question from the server? This action cannot be undone.',
        header: 'Delete Confirmation',
        icon: 'bi bi-exclamation-triangle-fill',
        acceptButtonStyleClass: 'p-button-danger',
        rejectButtonStyleClass: 'p-button-text',
        accept: () => {
          this.service.deleteQuestion(question.id).subscribe({
            next: () => {
              this.quizData.questions.splice(index, 1);
              this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Question removed from server.' });
            },
            error: (err) => {
              console.error('Error deleting question:', err);
              if (err.status === 500) {
                this.messageService.add({ 
                  severity: 'error', 
                  summary: 'Action Denied', 
                  detail: 'Cannot delete this question because students have already answered it.' 
                });
              } else {
                this.messageService.add({ 
                  severity: 'error', 
                  summary: 'Error', 
                  detail: 'Failed to delete question from server.' 
                });
              }
            }
          });
        }
      });
    } else {
      this.quizData.questions.splice(index, 1);
    }
  }

  updateSettings() {
    if (!this.activeQuizId) return;
    this.isSaving.set(true);
    const payload = {
      timeLimitInMinutes: this.quizData.timeLimitInMinutes,
      maxAttempts: this.quizData.maxAttempts
    };
    this.service.updateQuizSettings(this.activeQuizId, payload).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Settings updated successfully!' });
        this.isSaving.set(false);
      },
      error: (err) => {
        console.error('Error updating settings:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update settings.' });
        this.isSaving.set(false);
      }
    });
  }

  saveQuiz() {
    if (!this.selectedLectureId || !this.selectedCourseId) return;
    this.isSaving.set(true);

    if (this.activeQuizId) {
      console.log('🔄 [DOCTOR] Updating Existing Quiz. Quiz ID:', this.activeQuizId);
      this.uploadQuestions();
    } else {
      console.log('🆕 [DOCTOR] Creating New Quiz for Lecture:', this.selectedLectureId);
      this.service.createQuiz(
        this.selectedLectureId, 
        this.selectedCourseId, 
        this.quizData.timeLimitInMinutes, 
        this.quizData.maxAttempts
      ).subscribe({
        next: (res: any) => {
          this.activeQuizId = res.quizId || res.data?.quizId;
          this.uploadQuestions();
        },
        error: (err) => {
          console.error('Error creating quiz:', err);
          this.isSaving.set(false);
        }
      });
    }
  }

  uploadQuestions() {
    const newQuestions = this.quizData.questions
      .filter(q => !q.isExisting)
      .map((q, index) => {
        console.log(`📝 [DOCTOR] Mapping New Question #${index + 1}:`, q);
        const mappedOptions = q.type === 'multiple-choice' 
          ? q.options.map((opt: any, i: number) => ({
              id: opt.id || null,
              text: opt.text,
              isCorrect: i === q.correctOption
            }))
          : [];

        // For True/False, we handle it specially if the server expects options or just correctAnswer
        const typeStr = q.type === 'multiple-choice' ? 'MCQ' : q.type === 'true-false' ? 'TrueFalse' : 'Essay';
        
        return {
          text: q.text,
          type: typeStr,
          points: q.points,
          orderIndex: index,
          correctAnswer: q.type === 'true-false' ? (q.correctOption === 0 ? 'True' : 'False') : '',
          options: mappedOptions
        };
      });

    if (newQuestions.length === 0) {
      this.isSaving.set(false);
      this.messageService.add({ severity: 'warn', summary: 'Warning', detail: 'No new questions to add.' });
      return;
    }

    if (this.activeQuizId) {
      console.log('📤 [DOCTOR] Sending Bulk Questions Payload:', newQuestions);
      this.service.bulkAddQuestions(this.activeQuizId, newQuestions).subscribe({
        next: (res) => {
          console.log('Bulk upload success:', res);
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Questions uploaded successfully!' });
          this.fetchQuiz(); // Refresh to get IDs for new questions
          this.isSaving.set(false);
        },
        error: (err) => {
          console.error('Error uploading questions:', err);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to upload questions.' });
          this.isSaving.set(false);
        }
      });
    }
  }

  updateQuestion(q: any) {
    if (!q.id) return;
    
    const typeStr = q.type === 'multiple-choice' ? 'MCQ' : q.type === 'true-false' ? 'TrueFalse' : 'Essay';
    const typeNum = q.type === 'multiple-choice' ? 0 : q.type === 'true-false' ? 1 : 2;

    const mappedOptions = q.type === 'multiple-choice' 
      ? q.options.map((opt: any, i: number) => ({
          id: opt.id || null,
          text: opt.text,
          isCorrect: i === q.correctOption,
          IsCorrect: i === q.correctOption // Support both casings
        }))
      : [];

    const payload: any = {
      id: q.id,
      text: q.text,
      type: typeStr,
      questionType: typeNum, // Some APIs use this
      points: q.points,
      correctAnswer: q.type === 'multiple-choice' ? (q.options[q.correctOption]?.text || '') : (q.correctOption === 0 ? 'True' : 'False'),
      options: mappedOptions
    };

    // If it's MCQ, let's also try to send the type as a number if needed
    if (typeof typeNum === 'number') {
       (payload as any).type = typeNum; 
    }

    console.log('🆙 [DOCTOR] Updating Single Question Payload (Enhanced):', payload);
    this.service.updateQuestion(q.id, payload).subscribe({
      next: (res) => {
        console.log('✅ [DOCTOR] Update question success:', res);
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Question updated successfully!' });
      },
      error: (err) => {
        console.error('Error updating question:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to update question.' });
      }
    });
  }
}
