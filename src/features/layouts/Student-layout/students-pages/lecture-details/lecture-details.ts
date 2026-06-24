import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CourseService } from '../../../../Services/course.service';
import { Lecture } from '../../../../interfaces/lecture';
import { SafeUrlPipe } from '../../../../../shared/pipes/safe-url.pipe';
import { catchError, map, of, switchMap } from 'rxjs';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

/**
 * Component to display lecture details and manage interactive content like quizzes and downloads.
 */
@Component({
  selector: 'app-lecture-details',
  standalone: true,
  imports: [CommonModule, RouterLink, SafeUrlPipe, FormsModule, ToastModule, ConfirmDialogModule],
  providers: [MessageService, ConfirmationService],
  templateUrl: './lecture-details.html',
  styleUrl: './lecture-details.scss',
})
export class LectureDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private courseService = inject(CourseService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private platformId = inject(PLATFORM_ID);

  courseId = signal<string | null>(null);
  lectureId = signal<string | null>(null);
  lecture = signal<Lecture | null>(null);
  
  videoData = signal<any>(null);
  pdfData = signal<any>(null);
  quizData = signal<any>(null);
  assignmentData = signal<any>(null);
  attendanceStatus = signal<any>(null);
  courseAttendancePercent = signal<number>(0);
  courseProgress = signal<number>(0);
  instructor = signal<any>(null); // To hold doctor details for chat
  isCompleted = signal(false); // Direct signal for UI completion
  quizStatus = signal<any>(null); // To track if student already submitted
  
  // UI State
  activeTab: string = 'overview';
  isLoading = signal(true);
  isAudio = signal(false);
  
  // Assignment Submission State
  isAssignmentModalOpen = signal(false);
  assignmentSubmissionMode = signal<'file' | 'url'>('file');
  assignmentFile = signal<File | null>(null);
  assignmentUrl = signal<string>('');
  isSubmittingAssignment = signal(false);
  assignmentStatusObj = signal<any>(null); // Details of submission
  
  // Quiz Attempts State
  quizAttemptsUsed = signal<number>(0);
  quizMaxAttempts = signal<number>(1);
  canAttemptQuiz = signal<boolean>(true);
  serverBlockedQuiz = signal<boolean>(false);
  
  // Quiz State
  isQuizOpen = signal(false);
  isSubmittingQuiz = signal(false);
  selectedAnswers: { [questionId: string]: any } = {};

  getOptionText(opt: any, index: number): string {
    if (!opt) return '';
    if (typeof opt === 'string') return opt;
    return opt.text || opt.Text || opt.content || opt.optionText || `Option ${index + 1}`;
  }

  getOptionId(opt: any): string {
    if (!opt) return '';
    if (typeof opt === 'string') return opt;
    // الأولوية دائماً للـ ID الحقيقي من السيرفر لضمان دقة التصحيح
    return opt.id || opt.Id || opt.optionId || opt.optionUUID || opt.uuid || opt.text || opt.Text || '';
  }

  onSelectOption(qId: string, opt: any) {
    // التقاط الكود الحقيقي والنص الحقيقي من الكائن المختار مباشرة
    const id = opt.id || opt.Id || opt.optionId || opt.optionUUID || opt.uuid || '';
    const text = opt.text || opt.Text || opt.content || opt.optionText || '';
    
    this.selectedAnswers = {
      ...this.selectedAnswers,
      [qId]: { id, text }
    };
    
    console.log(`🎯 [QUIZ] Saved Selection for Question ${qId}:`, {
      optionId: id,
      optionText: text
    });
  }

  // Attendance State
  attendanceCode = signal<string>('');
  isSubmittingAttendance = signal(false);

  ngOnInit(): void {
    this.courseId.set(this.route.snapshot.paramMap.get('courseId'));
    this.lectureId.set(this.route.snapshot.paramMap.get('lectureId'));

    if (this.courseId() && this.lectureId()) {
      this.fetchFullLectureData();
    } else {
      this.isLoading.set(false);
    }
  }

  talkToDoctor() {
    const inst = this.instructor();
    if (!inst) return;
    
    this.router.navigate(['/messages'], {
      queryParams: {
        instructorId: inst.id || inst.participantId,
        instructorName: inst.name || inst.fullName
      }
    });
  }

  fetchFullLectureData(): void {
    const cId = this.courseId();
    const lId = this.lectureId();
    if (!cId || !lId) return;

    this.courseService.getLectureDetails(cId, lId).subscribe({
      next: (res) => {
        if (res) {
          this.lecture.set(res);
          this.isAudio.set(res.video?.url?.toLowerCase().includes('audio') || false);
          // Sync direct completion signal
          if (res.video?.isWatched) {
            this.isCompleted.set(true);
          }
        }
        this.fetchAdditionalMaterials(lId);
        this.fetchQuizStatus(); // Fetch status after lecture is populated to use quizId
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching lecture details:', err);
        this.isLoading.set(false);
      }
    });

    // Fetch Instructor Details with Auth Service Sync
    this.courseService.getCourseInstructor(cId).pipe(
      switchMap(res => {
        if (res && res.doctorId && (!res.fullName || !res.profileImage)) {
          // If Academic data is incomplete, fetch full details from Auth service
          return this.courseService.getDoctorDetails(res.doctorId).pipe(
            map(doctorAuthData => ({
              ...res,
              fullName: doctorAuthData?.fullName || doctorAuthData?.userName || res.fullName,
              profileImage: doctorAuthData?.profileImageUrl || doctorAuthData?.image || res.profileImage,
              department: doctorAuthData?.department || res.department
            })),
            catchError(() => of(res)) // Fallback to academic data if auth fails
          );
        }
        return of(res);
      }),
      catchError(() => of(null))
    ).subscribe(res => {
      this.instructor.set(res);
    });
  }

  fetchAdditionalMaterials(lId: string): void {
    // Video
    this.courseService.getLectureVideo(lId).pipe(catchError(() => of(null))).subscribe(res => {
      if (res) {
        const url = res.url || res.fileUrl || res.videoUrl;
        const processed = this.formatFileUrl(url);
        this.videoData.set({ ...res, processedUrl: processed });
        const audioExtensions = ['.mp3', '.wav', '.m4a', '.aac', '.ogg'];
        this.isAudio.set(audioExtensions.some(ext => processed.toLowerCase().endsWith(ext)));
      }
    });

    // PDF
    this.courseService.getLecturePdf(lId).pipe(catchError(() => of(null))).subscribe(res => {
      if (res) {
        const url = res.fileUrl || res.url;
        this.pdfData.set({ ...res, processedUrl: this.formatFileUrl(url) });
      }
    });

    // Assignment - fetch by lectureId to get the assignmentId
    this.courseService.getLectureAssignment(lId).pipe(catchError(() => of(null))).subscribe(res => {
      if (res) {
        const url = res.fileUrl || res.url;
        this.assignmentData.set({ ...res, processedUrl: this.formatFileUrl(url) });
        console.log('📋 [ASSIGNMENT] Assignment data loaded:', res);
        // Use assignmentId (id field) for status check
        const assignmentId = res.id || res.assignmentId;
        if (assignmentId) {
          this.fetchAssignmentStatus(assignmentId);
        }
      }
    });

    this.courseService.getLectureQuiz(lId).pipe(catchError(() => of(null))).subscribe(res => {
      let normalizedQuiz = res;
      if (res && Array.isArray(res)) {
        normalizedQuiz = { questions: res, id: lId };
      } else if (res && res.items) {
        normalizedQuiz = { questions: res.items, ...res };
      }
      
      if (normalizedQuiz && normalizedQuiz.questions) {
        normalizedQuiz.questions.forEach((q: any) => {
          if (q.options && Array.isArray(q.options)) {
            q.options.sort((a: any, b: any) => {
              const textA = this.getOptionText(a, 0);
              const textB = this.getOptionText(b, 0);
              return textA.localeCompare(textB, 'ar');
            });
          }
        });
      }
      this.quizData.set(normalizedQuiz);
      this.checkQuizStatus(lId);
    });

    // Attendance Status
    this.fetchAttendanceStatus();

    // Course Attendance Percent
    if (this.courseId()) {
      this.courseService.getCourseAttendancePercentage(this.courseId()!).pipe(catchError(() => of(0))).subscribe(res => {
        console.log('Attendance Percent Response:', res);
        this.courseAttendancePercent.set(res?.percentage || res || 0);
      });
      // Course Overall Progress
      this.courseService.getCourseProgress(this.courseId()!).pipe(catchError(() => of({}))).subscribe(res => {
        console.log('🔍 [PROGRESS DEBUG] Full Response:', JSON.stringify(res, null, 2));
        const val = (res && typeof res === 'object') ? 
          (res.completionPercentage ?? res.progressPercentage ?? res.percentage ?? res.progress ?? 0) : 
          (res ?? 0);
        console.log('📊 [PROGRESS DEBUG] Calculated Value:', val);
        this.courseProgress.set(Math.round(Number(val)));
      });
    }
  }

  formatFileUrl(url: string | undefined): string {
    if (!url) return '';
    return this.courseService.getFullImageUrl(url);
  }

  getVideoUrl() {
    return this.videoData()?.processedUrl || this.videoData()?.url || this.lecture()?.video?.url || '';
  }

  fetchAttendanceStatus() {
    const lId = this.lectureId();
    if (!lId) return;

    // 1. Try fetching from server
    this.courseService.getLectureAttendanceStatus(lId).pipe(
      catchError(() => of(null))
    ).subscribe((res: any) => {
      console.log('📍 [ATTENDANCE DEBUG] Status:', res);
      
      // 2. Check Daily Persistence Fallback (if server fails or returns false)
      const today = new Date().toISOString().split('T')[0];
      const persistenceKey = `attendees_${today}_${lId}`;
      const locallyMarked = JSON.parse(localStorage.getItem(persistenceKey) || '[]');
      
      let isAttended = res?.isAttended || res?.IsAttended || false;
      let isManual = res?.isManual || res?.IsManual || false;

      // Simple sync: if anyone was marked in this lecture today on this browser, show it as verified
      if (!isAttended && locallyMarked.length > 0) {
        isAttended = true;
        isManual = true;
      }

      this.attendanceStatus.set({ ...res, isAttended, isManual });
    });
  }

  // --- Attendance Functions ---
  submitAttendanceCode() {
    const code = this.attendanceCode().trim();
    const lId = this.lectureId();
    if (!code || !lId) return;

    this.isSubmittingAttendance.set(true);
    this.courseService.registerAttendance(lId, code).subscribe({
      next: (res: any) => {
        this.isSubmittingAttendance.set(false);
        this.messageService.add({ 
          severity: 'success', 
          summary: 'Success', 
          detail: 'Attendance registered successfully!' 
        });
        // Refresh status
        this.fetchAttendanceStatus();
        // Refresh percentage
        if (this.courseId()) {
          this.courseService.getCourseAttendancePercentage(this.courseId()!).subscribe(p => {
            this.courseAttendancePercent.set(p?.percentage || p || 0);
          });
        }
      },
      error: (err) => {
        this.isSubmittingAttendance.set(false);
        this.messageService.add({ 
          severity: 'error', 
          summary: 'Invalid Code', 
          detail: 'The attendance code you entered is incorrect.' 
        });
      }
    });
  }

  // --- Quiz Functions ---
  startQuiz() {
    if (this.quizData() || this.lecture()?.quiz) {
      if (!this.canAttemptQuiz()) {
        this.messageService.add({ severity: 'error', summary: 'Max Attempts Reached', detail: 'You have exhausted all your attempts for this quiz.' });
        return;
      }
      this.isQuizOpen.set(true);
      this.selectedAnswers = {}; // Reset answers
    } else {
      this.isLoading.set(true);
      this.courseService.getLectureQuiz(this.lectureId()!).subscribe({
        next: (res) => {
          this.isLoading.set(false);
          let normalizedQuiz = res;
          if (res && Array.isArray(res)) {
            normalizedQuiz = { questions: res, id: this.lectureId() };
          } else if (res && res.items) {
            normalizedQuiz = { questions: res.items, ...res };
          }

          if (normalizedQuiz && normalizedQuiz.questions) {
            this.quizData.set(normalizedQuiz);
            this.isQuizOpen.set(true);
            this.selectedAnswers = {};
          } else {
            this.messageService.add({ severity: 'warn', summary: 'Info', detail: 'No quiz available for this module yet.' });
          }
        },
        error: (err) => {
          this.isLoading.set(false);
          if (err.status === 403) {
            this.serverBlockedQuiz.set(true);
            this.messageService.add({ severity: 'error', summary: 'Access Denied', detail: 'The server has locked this quiz and will not provide the questions.' });
          } else {
            this.messageService.add({ severity: 'warn', summary: 'Info', detail: 'No quiz available for this module.' });
          }
        }
      });
    }
  }

  closeQuiz() {
    this.isQuizOpen.set(false);
  }

  closeQuizAndResult() {
    this.quizResult.set(null);
    this.isQuizOpen.set(false);
  }

  checkQuizStatus(lId: string) {
    const quizId = this.lecture()?.quiz?.id || this.quizData()?.id;
    const statusApi = quizId 
      ? this.courseService.getQuizStatusById(quizId)
      : this.courseService.getQuizStatus(lId);
      
    statusApi.pipe(catchError(() => of(null))).subscribe(res => {
      // لو فيه محاولة (Attempt) ناجحة أو موجودة، نحمل النتيجة فوراً
      if (res && (res.hasAttempt || res.isSolved || res.data?.hasAttempt || res.isSubmitted)) {
        console.log('📝 Student already solved this quiz, fetching results...');
        this.fetchQuizResult();
      }
    });
  }

  submitQuiz() {
    const totalQuestions = this.quizData()?.questions?.length || 0;
    const answeredCount = Object.keys(this.selectedAnswers).length;

    const mappedAnswers = Object.keys(this.selectedAnswers).map(qId => ({
      questionId: qId,
      selectedOptionId: this.selectedAnswers[qId].id,
      answerText: this.selectedAnswers[qId].text
    }));

    const payload = { 
      answers: mappedAnswers 
    };

    if (answeredCount < totalQuestions) {
      this.confirmationService.confirm({
        message: 'You haven\'t answered all questions. Submit anyway?',
        header: 'Incomplete Quiz',
        icon: 'bi bi-exclamation-triangle-fill',
        accept: () => this._performQuizSubmission(payload)
      });
      return;
    }

    this._performQuizSubmission(payload);
  }

  private _performQuizSubmission(payload: any) {
    console.log('🚀 [STUDENT] Submitting Quiz Payload (Strict Swagger Mode):', JSON.stringify(payload));
    this.isSubmittingQuiz.set(true);
    
    this.courseService.submitQuiz(this.lectureId()!, payload).subscribe({
      next: (res) => {
        console.log('✅ [STUDENT] Quiz Submit Response:', res);
        this.isSubmittingQuiz.set(false);
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Quiz submitted successfully!' });
        this.fetchQuizResult(); // Load and show results
      },
      error: (err) => {
        this.isSubmittingQuiz.set(false);
        console.error('❌ [STUDENT] Quiz Submit Full Error Object:', err);
        
        // لو الطالب حل الامتحان قبل كده، نعتبرها نجاح ونعرض النتيجة
        if (err.error?.message?.includes('already submitted') || err.status === 400) {
          console.log('🔄 Quiz was already submitted, loading results instead...');
          this.messageService.add({ severity: 'info', summary: 'Note', detail: 'This quiz was already submitted. Displaying your previous result.' });
          this.fetchQuizResult();
          return;
        }

        if (err.error) console.error('❌ [STUDENT] Server Error Detail:', err.error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to submit quiz. Check console.' });
      }
    });
  }

  quizResult = signal<any>(null);
  quizReview = signal<any[]>([]);

  fetchQuizResult() {
    this.courseService.getQuizResult(this.lectureId()!).subscribe(res => {
      console.log('📊 [STUDENT] Quiz Result:', res);
      
      // تأمين البيانات لو الأسماء في السيرفر مختلفة
      const normalizedResult = {
        score: res?.score ?? res?.Score ?? res?.totalScore ?? res?.TotalScore ?? 0,
        totalPoints: res?.totalPoints ?? res?.TotalPoints ?? res?.questionsCount ?? 0,
        percentage: res?.percentage ?? res?.Percentage ?? 0,
        correctAnswers: res?.correctAnswers ?? res?.CorrectAnswers ?? 0,
        incorrectAnswers: res?.incorrectAnswers ?? res?.IncorrectAnswers ?? 0
      };
      
      this.quizResult.set(normalizedResult);
      this.fetchQuizReview();
    });
  }

  fetchQuizStatus() {
    const lId = this.lectureId();
    if (!lId) return;
    
    // Check if we have quizId from lecture details
    const quizId = this.lecture()?.quiz?.id;
    const statusApi = quizId 
      ? this.courseService.getQuizStatusById(quizId)
      : this.courseService.getQuizStatus(lId);

    statusApi.subscribe({
      next: (res) => {
        console.log('📝 [QUIZ DEBUG] Status API Response:', res);
        
        // Attempt tracking logic
        let attemptsUsed = res?.attemptsUsed ?? res?.attempts ?? res?.AttemptsUsed ?? res?.attemptCount ?? res?.AttemptCount ?? res?.usedAttempts ?? res?.studentAttempts ?? res?.currentAttempt ?? 0;
        
        // Allow multiple attempts for testing (or read from backend)
        const maxAttempts = res?.maxAttempts ?? res?.MaxAttempts ?? res?.allowedAttempts ?? 100; 
        
        let hasSubmitted = !!(res?.isSubmitted || res?.IsSubmitted || res?.isSolved || res?.submitted || res?.hasAttempt);
        
        // If we know they submitted but attemptsUsed is 0, bump it to 1
        if (hasSubmitted && attemptsUsed === 0) {
            attemptsUsed = 1;
        }

        this.quizAttemptsUsed.set(attemptsUsed);
        this.quizMaxAttempts.set(maxAttempts);
        
        const exhausted = attemptsUsed >= maxAttempts;
        this.canAttemptQuiz.set(!exhausted);

        if (hasSubmitted || exhausted || attemptsUsed > 0) {
          this.quizStatus.set({ isSubmitted: true, ...res });
        } else {
          this.quizStatus.set({ isSubmitted: false });
        }
      },
      error: (err) => {
        console.warn('⚠️ [QUIZ DEBUG] Status API Failed.', err);
        this.quizStatus.set({ isSubmitted: false });
      }
    });
  }

  fetchQuizReview() {
    this.courseService.getQuizReview(this.lectureId()!).subscribe(res => {
      console.log('📝 [STUDENT] Quiz Review:', res);
      let reviewQuestions = res?.questions || res || [];
      const fullQuiz = this.quizData();

      // دمج الأسئلة الحالية مع المراجعة لضمان ظهور كل الأسئلة
      if (fullQuiz && fullQuiz.questions && Array.isArray(fullQuiz.questions)) {
        const mergedReview = fullQuiz.questions.map((q: any) => {
          const reviewData = reviewQuestions.find((rq: any) => (rq.questionId || rq.id) === q.id);
          
          // Find correct option from the quiz data options array
          const correctOption = q.options?.find((o: any) => o.isCorrect === true || o.IsCorrect === true);
          const correctAnswerText = correctOption ? (correctOption.text || correctOption.Text || correctOption.content || correctOption.optionText) : null;

          return {
            ...q,
            ...reviewData,
            isCorrect: reviewData?.isCorrect ?? false,
            // تحديث قراءة الحقل ليتوافق مع السيرفر (answerText)
            userAnswer: reviewData?.answerText ?? reviewData?.AnswerText ?? reviewData?.userAnswer ?? reviewData?.UserAnswer ?? 'Not Answered',
            correctAnswer: correctAnswerText ?? reviewData?.correctAnswer ?? reviewData?.CorrectAnswer ?? 'See Instructor'
          };
        });
        
        // ترتيب الأسئلة
        mergedReview.sort((a: any, b: any) => (a.order || 0) > (b.order || 0) ? 1 : -1);
        this.quizReview.set(mergedReview);

        // حساب الإحصائيات يدوياً لضمان دقتها وتفادي مشاكل الباكيند
        const correctCount = mergedReview.filter((q: any) => q.isCorrect).length;
        const totalCount = mergedReview.length;
        const incorrectCount = totalCount - correctCount;
        const calcPercentage = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

        this.quizResult.update(prev => ({
          ...prev,
          correctAnswers: correctCount,
          incorrectAnswers: incorrectCount,
          totalPoints: totalCount, 
          score: correctCount,
          percentage: calcPercentage
        }));

      } else {
        this.quizReview.set(reviewQuestions);
      }
    });
  }

  // --- Download Function ---
  triggerDownload(url: string, fileName: string = 'lecture-material') {
    if (!url) return;
    
    this.courseService.downloadFile(url).subscribe({
      next: (blob) => {
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        link.download = fileName;
        link.click();
        window.URL.revokeObjectURL(link.href);

        // Mark PDF as viewed automatically
        const lId = this.lectureId();
        if (lId && fileName.toLowerCase().includes('notes')) {
          console.log('📘 Marking PDF as viewed for lecture:', lId);
          this.courseService.markPdfAsViewed(lId).subscribe({
            next: (res) => {
              console.log('✅ PDF marked as viewed successfully:', res);
              // Refresh progress
              if (this.courseId()) {
                console.log('Refreshing progress after PDF view...');
                this.courseService.getCourseProgress(this.courseId()!).subscribe(progressRes => {
                  console.log('New Course Progress after PDF view:', progressRes);
                  const val = (progressRes && typeof progressRes === 'object') ? (progressRes.progressPercentage || progressRes.percentage || 0) : (progressRes || 0);
                  this.courseProgress.set(Math.round(val));
                });
              }
            },
            error: (err) => console.error('❌ Failed to mark PDF as viewed:', err)
          });
        }
      },
      error: () => {
        // لو فشل التحميل اليدوي، نجرب نفتح الرابط كـ fallback
        window.open(url, '_blank');
      }
    });
  }

  openAssignment() {
    this.isAssignmentModalOpen.set(true);
  }

  closeAssignment() {
    this.isAssignmentModalOpen.set(false);
    this.assignmentFile.set(null);
    this.assignmentUrl.set('');
  }

  fetchAssignmentStatus(assignmentId?: string) {
    const lId = this.lectureId();
    if (!lId) return;

    // Use provided assignmentId or get from already-loaded assignmentData
    const aId = assignmentId || this.assignmentData()?.id || this.assignmentData()?.assignmentId;
    if (!aId) {
      console.warn('⚠️ [ASSIGNMENT] No assignmentId found, skipping status fetch');
      return;
    }

    this.courseService.getAssignmentStatus(aId).pipe(catchError(() => of(null))).subscribe(res => {
      console.log('📝 [ASSIGNMENT DEBUG] Status Response:', res);
      if (res) {
        this.assignmentStatusObj.set(res);
      }
    });
  }

  onAssignmentFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.assignmentFile.set(file);
    }
  }

  submitAssignment() {
    const lId = this.lectureId();
    if (!lId) return;

    // Get the assignmentId from loaded assignment data
    const assignmentId = this.assignmentData()?.id || this.assignmentData()?.assignmentId;
    if (!assignmentId) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Assignment ID not found. Please refresh and try again.' });
      return;
    }

    const mode = this.assignmentSubmissionMode();
    this.isSubmittingAssignment.set(true);

    // API only accepts file upload
    const file = this.assignmentFile();
    if (!file) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Please select a file to upload.' });
      this.isSubmittingAssignment.set(false);
      return;
    }

    console.log('📤 [ASSIGNMENT] Submitting file for assignmentId:', assignmentId);
    this.courseService.submitAssignmentFile(assignmentId, file).subscribe({
      next: (res) => {
        this.handleAssignmentSuccess();
      },
      error: (err) => {
        this.handleAssignmentError(err);
      }
    });
  }

  private handleAssignmentSuccess() {
    this.isSubmittingAssignment.set(false);
    this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Assignment submitted successfully!' });
    this.closeAssignment();
    this.fetchAssignmentStatus(); // Refresh status
  }

  private handleAssignmentError(err: any) {
    this.isSubmittingAssignment.set(false);
    console.error('Assignment submission error', err);
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to submit assignment. Please try again.' });
  }

  // Custom Audio Player State
  isPlaying = signal(false);
  currentTime = signal(0);
  duration = signal(0);
  audioProgress = signal(0);
  private audioRef?: HTMLAudioElement;

  markAsWatched() {
    const l = this.lecture();
    if (!l?.id) return;

    // Direct UI Update (100% Guaranteed)
    this.isCompleted.set(true);

    // Optimistic Update for data object
    if (l.video) {
      const updatedLecture = { ...l };
      updatedLecture.video = { ...l.video, isWatched: true };
      this.lecture.set(updatedLecture);
    }

    this.courseService.markAsViewed(l.id).subscribe({
      next: (res) => {
        console.log('Marked as viewed successfully. API Response:', res);
        
        // Refresh progress after marking as viewed
        if (this.courseId()) {
          console.log('🔄 [PROGRESS DEBUG] Refreshing course progress...');
          this.courseService.getCourseProgress(this.courseId()!).subscribe(progressRes => {
            console.log('🔍 [PROGRESS DEBUG] Refresh Response:', JSON.stringify(progressRes, null, 2));
            const val = (progressRes && typeof progressRes === 'object') ? 
              (progressRes.completionPercentage ?? progressRes.progressPercentage ?? progressRes.percentage ?? progressRes.progress ?? 0) : 
              (progressRes || 0);
            this.courseProgress.set(Math.round(Number(val)));
          });
        }
      },
      error: (err: any) => {
        console.error('Failed to mark as viewed:', err);
      }
    });
  }

  // Audio Control Methods
  togglePlay() {
    if (!this.audioRef) {
      this.audioRef = document.querySelector('.native-audio-player') as HTMLAudioElement;
      if (this.audioRef) {
        this.audioRef.ontimeupdate = () => {
          this.currentTime.set(this.audioRef!.currentTime);
          this.audioProgress.set((this.audioRef!.currentTime / (this.audioRef!.duration || 1)) * 100);
        };
        this.audioRef.onloadedmetadata = () => {
          this.duration.set(this.audioRef!.duration);
        };
        this.audioRef.onended = () => {
          this.isPlaying.set(false);
          this.markAsWatched(); 
        };
      }
    }

    if (this.audioRef) {
      if (this.isPlaying()) {
        this.audioRef.pause();
      } else {
        this.audioRef.play();
      }
      this.isPlaying.set(!this.isPlaying());
    }
  }

  seekAudio(event: any) {
    const value = event.target.value;
    if (this.audioRef) {
      const time = (value / 100) * (this.audioRef.duration || 0);
      this.audioRef.currentTime = time;
    }
  }

  formatTime(time: number): string {
    if (!time || isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  }
}
