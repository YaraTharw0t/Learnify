import { Component, inject, OnInit, signal, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CourseService } from '../../../../Services/course.service';
import { Lecture } from '../../../../interfaces/lecture';
import { SafeUrlPipe } from '../../../../../shared/pipes/safe-url.pipe';
import { catchError, map, of, switchMap } from 'rxjs';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

/**
 * Component to display lecture details and manage interactive content like quizzes and downloads.
 */
@Component({
  selector: 'app-lecture-details',
  standalone: true,
  imports: [CommonModule, RouterLink, SafeUrlPipe, FormsModule, ToastModule],
  providers: [MessageService],
  templateUrl: './lecture-details.html',
  styleUrl: './lecture-details.scss',
})
export class LectureDetails implements OnInit {
  private route = inject(ActivatedRoute);

  getOptionText(opt: any, index: number): string {
    if (!opt) return '';
    if (typeof opt === 'string') return opt;
    const text = opt.text || opt.Text || opt.content || opt.optionText;
    if (text) return text;
    return `Option ${index + 1}`;
  }

  getOptionId(opt: any): string {
    if (typeof opt === 'string') return opt;
    return opt.Id || opt.id || '';
  }

  getOptionValue(opt: any): string {
    if (typeof opt === 'string') return opt;
    return opt.Text || opt.text || opt.Id || opt.id || '';
  }

  private router = inject(Router);
  private courseService = inject(CourseService);
  private messageService = inject(MessageService);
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
  
  // UI State
  activeTab: string = 'overview';
  isLoading = signal(true);
  isAudio = signal(false);
  
  // Quiz State
  isQuizOpen = signal(false);
  selectedAnswers: { [questionId: string]: any } = {};

  onSelectOption(qId: string, opt: any) {
    const id = typeof opt === 'string' ? opt : (opt.Id || opt.id || '');
    let text = typeof opt === 'string' ? opt : (opt.Text || opt.text || '');
    
    // Clean text: remove prefixes like (A), (B), (أ), (ب) and leading spaces/dots
    text = text.replace(/^[\(\[\{]?[a-zA-Zأ-ي\d][\)\]\}]?[\s\.\-]*/, '').trim();
    
    this.selectedAnswers[qId] = { id, text };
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

    // Assignment
    this.courseService.getLectureAssignment(lId).pipe(catchError(() => of(null))).subscribe(res => {
      if (res) {
        const url = res.fileUrl || res.url;
        this.assignmentData.set({ ...res, processedUrl: this.formatFileUrl(url) });
      }
    });

    // Quiz
    this.courseService.getLectureQuiz(lId).pipe(catchError(() => of(null))).subscribe(res => {
      this.quizData.set(res);
    });

    // Attendance Status
    this.fetchAttendanceStatus();

    // Course Attendance Percent
    if (this.courseId()) {
      this.courseService.getCourseAttendancePercentage(this.courseId()!).pipe(catchError(() => of(0))).subscribe(res => {
        this.courseAttendancePercent.set(res?.percentage || res || 0);
      });
      // Course Overall Progress
      this.courseService.getCourseProgress(this.courseId()!).pipe(catchError(() => of(0))).subscribe(res => {
        this.courseProgress.set(res?.progressPercentage || res || 0);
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
    this.courseService.getLectureAttendanceStatus(lId).pipe(catchError(() => of(null))).subscribe(res => {
      this.attendanceStatus.set(res);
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
    if (this.quizData()) {
      this.isQuizOpen.set(true);
      this.selectedAnswers = {}; // Reset answers
    } else {
      this.messageService.add({ severity: 'warn', summary: 'Info', detail: 'No quiz available for this module.' });
    }
  }

  closeQuiz() {
    this.isQuizOpen.set(false);
  }

  submitQuiz() {
    const totalQuestions = this.quizData()?.questions?.length || 0;
    const answeredCount = Object.keys(this.selectedAnswers).length;

    if (answeredCount < totalQuestions) {
      if (!confirm('You haven\'t answered all questions. Submit anyway?')) return;
    }

    const mappedAnswers = Object.keys(this.selectedAnswers).map(qId => ({
      id: qId,
      questionId: qId,
      selectedOptionId: this.selectedAnswers[qId].id,
      optionId: this.selectedAnswers[qId].id,
      answer: this.selectedAnswers[qId].text,
      answerText: this.selectedAnswers[qId].text
    }));

    const payload = { 
      quizId: this.quizData()?.id || this.quizData()?.quizId,
      lectureId: this.lectureId()!,
      answers: mappedAnswers 
    };

    console.log('🚀 [STUDENT] Submitting Quiz Payload (Comprehensive):', JSON.stringify(payload));
    
    this.courseService.submitQuiz(this.lectureId()!, payload).subscribe({
      next: (res) => {
        console.log('✅ [STUDENT] Quiz Submit Response:', res);
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Quiz submitted successfully!' });
        this.fetchQuizResult(); // Load and show results
      },
      error: (err) => {
        console.error('❌ [STUDENT] Quiz Submit Full Error Object:', err);
        if (err.error) console.error('❌ [STUDENT] Server Error Detail:', err.error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to submit quiz. Check console.' });
      }
    });
    // this.closeQuiz(); // Don't close immediately so user can see error if any
  }

  quizResult = signal<any>(null);
  quizReview = signal<any[]>([]);

  fetchQuizResult() {
    this.courseService.getQuizResult(this.lectureId()!).subscribe(res => {
      console.log('📊 [STUDENT] Quiz Result:', res);
      this.quizResult.set(res);
      this.fetchQuizReview();
    });
  }

  fetchQuizReview() {
    this.courseService.getQuizReview(this.lectureId()!).subscribe(res => {
      console.log('📝 [STUDENT] Quiz Review:', res);
      this.quizReview.set(res?.questions || res || []);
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
        if (lId && fileName.toLowerCase().includes('pdf')) {
          this.courseService.markPdfAsViewed(lId).subscribe();
        }
      },
      error: () => {
        // لو فشل التحميل اليدوي، نجرب نفتح الرابط كـ fallback
        window.open(url, '_blank');
      }
    });
  }

  openAssignment() {
    const aData = this.assignmentData();
    const url = aData?.processedUrl;
    if (url) {
      this.triggerDownload(url, 'assignment-file');
    } else {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No assignment file available.' });
    }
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
      next: () => {
        console.log('Marked as viewed successfully');
        // Temporarily disabled progress refresh due to CORS on progress server
        /*
        if (this.courseId()) {
          this.courseService.getCourseProgress(this.courseId()!).subscribe(res => {
            this.courseProgress.set(res?.progressPercentage || res || 0);
          });
        }
        */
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
