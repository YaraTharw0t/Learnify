import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, map } from 'rxjs';
import { DoctorEndpoints } from '../enums/doctor-endpoints';
import { AcademicEndpoints } from '../enums/academic-endpoints';
import { AttendanceEndpoints } from '../enums/attendance-endpoints';
import { GradeEndpoints } from '../enums/grade-endpoints';
import { QuizEndpoints } from '../enums/quiz-endpoints';
import { NotificationEndpoints } from '../enums/notification-endpoints';
import { MessageEndpoints } from '../enums/message-endpoints';
import { REPORTING_URL, ACADEMIC_URL, MESSAGE_URL, ATTENDANCE_URL, GRADE_URL, EXAM_URL, NOTIFICATION_URL, AUTH_URL } from '../../Tokens/API-Token';
import { DoctorDashboardStats } from '../interfaces/doctor-dashboard';
import { env } from '../../enviroment/env';

@Injectable({
  providedIn: 'root'
})
export class DoctorDashboardService {
  private http = inject(HttpClient);
  private reportingUrl = env.apiUrlReporting;
  private academicUrl = env.apiUrlAcademic;
  private messageUrl = env.apiUrlMessage;
  private attendanceUrl = env.apiUrlAttendance;
  private gradeUrl = env.apiUrlGrade;
  private examUrl = env.apiUrlExam;
  private notificationUrl = env.apiUrlNotification;
  private authUrl = env.apiUrlAuth;

  public unreadCount = signal<number>(0);
  public unreadMessagesCount = signal<number>(0);
  private platformId = inject(PLATFORM_ID);

  // Appearance and Language Management
  public isDarkMode = signal<boolean>(
    isPlatformBrowser(this.platformId) ? localStorage.getItem('theme') === 'dark' : false
  );
  public currentLang = signal<string>(
    isPlatformBrowser(this.platformId) ? localStorage.getItem('lang') || 'en' : 'en'
  );

  public currentUser = signal<any>(
    isPlatformBrowser(this.platformId) ? JSON.parse(localStorage.getItem('userData') || '{}') : {}
  );

  toggleDarkMode() {
    if (!isPlatformBrowser(this.platformId)) return;
    
    this.isDarkMode.update(v => !v);
    const theme = this.isDarkMode() ? 'dark' : 'light';
    localStorage.setItem('theme', theme);
    
    // Apply globally
    if (this.isDarkMode()) {
      document.documentElement.classList.add('dark-mode');
      document.body.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark-mode');
      document.body.classList.remove('dark-mode');
    }
  }

  setLanguage(lang: string) {
    this.currentLang.set(lang);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('lang', lang);
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = lang;
      // Removed window.location.reload() for instant switching
    }
  }

  private addSkipLoader(url: string): string {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}skipLoader=true`;
  }

  getFullImageUrl(path: string | undefined | null): string {
    if (!path || path === 'string') return '';
    
    let cleanPath = path.trim();
    
    // Sanitize internal hostnames
    if (cleanPath.includes('academicservice')) {
      const parts = cleanPath.split(/uploads/i);
      if (parts.length > 1) {
        cleanPath = 'uploads' + parts[1];
      }
    }

    if (cleanPath.startsWith('http')) {
      if (cleanPath.includes('academicservice')) {
         cleanPath = cleanPath.replace(/http:\/\/academicservice/i, 'https://academic.learnefy.tech');
      }
      return cleanPath;
    }
    
    cleanPath = cleanPath.startsWith('/') ? cleanPath.substring(1) : cleanPath;
    const academicBase = 'https://academic.learnefy.tech';

    // If the path is just a placeholder name or too short, return the default right away
    if (cleanPath === 'default-lecture.png' || cleanPath.length < 5) {
      return 'https://placehold.co/400x225/4f46e5/ffffff?text=Lecture';
    }

    // We'll try the API path first as it's more reliable for internal images
    if (cleanPath.toLowerCase().startsWith('uploads/')) {
      return `${academicBase}/api/v1/academic/${cleanPath}`;
    }
    
    return `${academicBase}/api/v1/academic/Uploads/${cleanPath}`;
  }

  /**
   * Helper for user profile images
   */
  getProfileImageUrl(url: string | undefined): string {
    if (!url || url === 'default-user.png' || url === 'string') {
      return 'https://placehold.co/400x400/6366f1/ffffff?text=User';
    }

    if (url.startsWith('http')) return url;
    
    let cleanPath = url.trim().replace(/\\/g, '/');
    if (cleanPath.startsWith('./')) cleanPath = cleanPath.substring(2);
    if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);

    const cleanAuth = this.authUrl.endsWith('/') ? this.authUrl.slice(0, -1) : this.authUrl;
    
    if (cleanPath.toLowerCase().startsWith('uploads/')) {
      return `${cleanAuth}/${cleanPath}`;
    }
    return `${cleanAuth}/Uploads/${cleanPath}`;
  }

  // Common assets fallback
  getCoursePlaceholder(): string {
    return 'https://placehold.co/600x400/6366f1/ffffff?text=Course';
  }

  // Handle image loading errors
  handleImageError(event: any, type: 'course' | 'lecture' = 'course') {
    const currentSrc = event.target.src;
    
    // 1. Try academic uploads path first if Uploads failed
    if (currentSrc.includes('/Uploads/')) {
        const newSrc = currentSrc.replace('/Uploads/', '/api/v1/academic/uploads/');
        if (newSrc !== currentSrc) {
            event.target.src = newSrc;
            return;
        }
    }

    // 2. Final Fallback to high-quality generated assets
    const alt = event.target.alt || '';
    if (type === 'lecture') {
      event.target.src = 'assets/images/lecture-default.png'; // We'll map this or use a public high-quality URL
    } else {
      // Logic for thematic course covers
      if (alt.toLowerCase().includes('business') || alt.toLowerCase().includes('e-business')) {
        event.target.src = 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2426&auto=format&fit=crop';
      } else if (alt.toLowerCase().includes('tech') || alt.toLowerCase().includes('software') || alt.toLowerCase().includes('programming')) {
        event.target.src = 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=2670&auto=format&fit=crop';
      } else if (alt.toLowerCase().includes('math') || alt.toLowerCase().includes('science')) {
        event.target.src = 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=2670&auto=format&fit=crop';
      } else {
        event.target.src = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2671&auto=format&fit=crop';
      }
    }
    
    event.target.style.objectFit = 'cover';
  }

  // Get all courses for the current doctor
  getDoctorCourses(page: number = 1, pageSize: number = 100): Observable<any> {
    const url = this.addSkipLoader(`${this.reportingUrl}${DoctorEndpoints.DASHBOARD}`);
    return this.http.get<any>(url);
  }



  // Get specific course stats for the doctor
  getCourseStats(courseId: string): Observable<any> {
    const endpoint = DoctorEndpoints.COURSE_STATS.replace('{courseId}', courseId);
    const url = this.addSkipLoader(`${this.reportingUrl}${endpoint}`);
    return this.http.get<any>(url);
  }


  // Upload PDF for a lecture
  uploadLecturePdf(lectureId: string, file: File): Observable<any> {
    const url = AcademicEndpoints.ADMIN_LECTURE_PDF.replace('{lectureId}', lectureId);
    const formData = new FormData();
    formData.append('file', file);
    
    const targetUrl = this.academicUrl;
    // بنسيب الـ HttpClient هو اللي يحدد الـ Content-Type لـ FormData
    return this.http.post<any>(`${targetUrl}${url}`, formData);
  }

  // Upload Video for a lecture
  uploadLectureVideo(lectureId: string, file: File): Observable<any> {
    const url = AcademicEndpoints.ADMIN_LECTURE_VIDEO.replace('{lectureId}', lectureId);
    const formData = new FormData();
    formData.append('video', file);
    
    const targetUrl = this.academicUrl;
    // بنسيب الـ HttpClient هو اللي يحدد الـ Content-Type لـ FormData
    return this.http.post<any>(`${targetUrl}${url}`, formData);
  }

  // Upload Assignment for a lecture
  // NOTE: This endpoint is currently returning 405/404 from backend. 
  // It is prepared to match the PDF/Video upload pattern (/admin/lectures/{id}/assignment)
  uploadLectureAssignment(lectureId: string, file: File): Observable<any> {
    const url = AcademicEndpoints.ADMIN_LECTURE_ASSIGNMENT.replace('{lectureId}', lectureId);
    const formData = new FormData();
    formData.append('file', file);
    
    const targetUrl = this.academicUrl;
    // تم التجهيز بـ POST لتطابق نمط الرفع الإداري الناجح في باقي الملفات
    return this.http.post<any>(`${targetUrl}${url}`, formData);
  }

  // Upload Thumbnail for a lecture
  uploadLectureThumb(lectureId: string, file: File): Observable<any> {
    // نستخدم نفس الـ endpoint الخاص بتحديث المحاضرة في الأدمن لأنه هو اللي بيقبل الـ image
    const url = `/api/v1/academic/admin/lectures/${lectureId}`;
    const formData = new FormData();
    formData.append('image', file);
    
    const targetUrl = this.academicUrl;
    return this.http.put<any>(`${targetUrl}${url}`, formData);
  }

  // Attendance Methods
  generateAttendanceCode(lectureId: string, courseId: string, expiresInMinutes: number): Observable<any> {
    const url = AttendanceEndpoints.GENERATE_CODE.replace('{lectureId}', lectureId);
    return this.http.post<any>(`${this.attendanceUrl}${url}`, { courseId, expiresInMinutes });
  }

  getLectureAttendees(lectureId: string): Observable<any> {
    const url = AttendanceEndpoints.LECTURE_STUDENTS.replace('{lectureId}', lectureId);
    return this.http.get<any>(`${this.attendanceUrl}${this.addSkipLoader(url)}`);
  }

  manualAttendance(lectureId: string, studentId: string): Observable<any> {
    const url = AttendanceEndpoints.MANUAL_ATTENDANCE.replace('{lectureId}', lectureId);
    return this.http.put<any>(`${this.attendanceUrl}${url}`, { studentId });
  }

  // Grading Methods
  getCourseStudents(courseId: string): Observable<any> {
    const url = GradeEndpoints.COURSE_STUDENTS.replace('{courseId}', courseId);
    return this.http.get<any>(`${this.gradeUrl}${this.addSkipLoader(url)}`);
  }

  // Fallback: Get all students from Auth service if doctor has permissions
  getAllStudents(page: number = 1, pageSize: number = 200): Observable<any> {
    const url = `/api/v1/auth/admin/users?page=${page}&pageSize=${pageSize}&role=Student`;
    return this.http.get<any>(`${this.authUrl}${this.addSkipLoader(url)}`);
  }

  updateMidtermGrade(courseId: string, studentId: string, score: number): Observable<any> {
    const url = GradeEndpoints.UPDATE_MIDTERM.replace('{courseId}', courseId).replace('{studentId}', studentId);
    return this.http.put<any>(`${this.gradeUrl}${url}`, { score });
  }

  updateFinalGrade(courseId: string, studentId: string, score: number): Observable<any> {
    const url = GradeEndpoints.UPDATE_FINAL.replace('{courseId}', courseId).replace('{studentId}', studentId);
    return this.http.put<any>(`${this.gradeUrl}${url}`, { score });
  }

  getCourseLectures(courseId: string): Observable<any> {
    const url = `/api/v1/academic/admin/courses/${courseId}/lectures`;
    return this.http.get<any>(`${this.academicUrl}${this.addSkipLoader(url)}`);
  }

  getCourseGrades(courseId: string): Observable<any> {
    const url = GradeEndpoints.COURSE_STUDENTS.replace('{courseId}', courseId);
    return this.http.get<any>(`${this.gradeUrl}${url}`).pipe(map(res => res?.data || res));
  }

  getCourseStudentsDetails(courseId: string): Observable<any> {
    const url = `/api/v1/academic/admin/courses/${courseId}/students-details`;
    return this.http.get<any>(`${this.academicUrl}${this.addSkipLoader(url)}`);
  }

  // Quiz Methods
  createQuiz(lectureId: string, courseId: string, timeLimitInMinutes: number, maxAttempts: number): Observable<any> {
    const url = QuizEndpoints.CREATE_QUIZ.replace('{lectureId}', lectureId);
    return this.http.post<any>(`${this.examUrl}${url}`, { courseId, timeLimitInMinutes, maxAttempts });
  }

  addQuestionToQuiz(lectureId: string, payload: any): Observable<any> {
    const url = QuizEndpoints.ADD_QUESTION.replace('{lectureId}', lectureId);
    return this.http.post<any>(`${this.examUrl}${url}`, payload);
  }

  updateQuestion(questionId: string, payload: any): Observable<any> {
    const url = QuizEndpoints.UPDATE_QUESTION.replace('{questionId}', questionId);
    return this.http.put<any>(`${this.examUrl}${url}`, payload);
  }

  deleteQuestion(questionId: string): Observable<any> {
    const url = QuizEndpoints.DELETE_QUESTION.replace('{questionId}', questionId);
    return this.http.delete<any>(`${this.examUrl}${url}`);
  }

  updateQuizSettings(quizId: string, payload: any): Observable<any> {
    const url = QuizEndpoints.UPDATE_SETTINGS.replace('{quizId}', quizId);
    return this.http.put<any>(`${this.examUrl}${url}`, payload);
  }

  gradeEssayAnswer(quizId: string, attemptId: string, questionId: string, score: number): Observable<any> {
    const url = QuizEndpoints.GRADE_ESSAY.replace('{quizId}', quizId).replace('{attemptId}', attemptId).replace('{questionId}', questionId);
    return this.http.put<any>(`${this.examUrl}${url}`, { earnedPoints: score });
  }

  getQuizForLecture(lectureId: string): Observable<any> {
    const url = `/api/v1/exam/lectures/${lectureId}/quiz`;
    return this.http.get<any>(`${this.examUrl}${url}`);
  }

  getQuizDetails(quizId: string): Observable<any> {
    const url = `/api/v1/exam/admin/quizzes/${quizId}`;
    return this.http.get<any>(`${this.examUrl}${url}`);
  }

  bulkAddQuestions(quizId: string, questions: any[]): Observable<any> {
    const url = QuizEndpoints.BULK_ADD_QUESTIONS.replace('{quizId}', quizId);
    return this.http.post<any>(`${this.examUrl}${url}`, questions);
  }

  // Notification Methods
  getNotifications(page: number = 1, pageSize: number = 20): Observable<any> {
    const url = NotificationEndpoints.GET_ALL;
    const targetUrl = this.notificationUrl;
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString())
      .set('skipLoader', 'true');

    return this.http.get<any>(`${targetUrl}${url}`, { params }).pipe(
      map(res => {
        if (page === 1) {
          // Try to get total unread count from API first if available
          const totalUnread = res.totalUnreadCount ?? res.total_unread ?? res.unreadCount ?? res.unread_count ?? res.totalUnread;
          if (totalUnread !== undefined) {
            this.unreadCount.set(totalUnread);
          } else {
            const rawData = res.data || res || [];
            const items = Array.isArray(rawData) ? rawData : (rawData.items || []);
            const unread = items.filter((n: any) => !(n.isRead ?? n.is_read ?? n.read)).length;
            this.unreadCount.set(unread);
          }
        }
        return res;
      })
    );
  }

  markNotificationRead(notificationId: string): Observable<any> {
    const url = NotificationEndpoints.MARK_READ.replace('{notificationId}', notificationId);
    const targetUrl = this.notificationUrl;
    return this.http.put<any>(`${targetUrl}${url}`, {}).pipe(
      map(res => {
        this.unreadCount.update(c => Math.max(0, c - 1));
        return res;
      })
    );
  }

  markAllNotificationsRead(): Observable<any> {
    const url = NotificationEndpoints.MARK_ALL_READ;
    const targetUrl = this.notificationUrl;
    return this.http.put<any>(`${targetUrl}${url}`, {}).pipe(
      map(res => {
        this.unreadCount.set(0);
        return res;
      })
    );
  }

  deleteNotification(notificationId: string): Observable<any> {
    const url = NotificationEndpoints.DELETE.replace('{notificationId}', notificationId);
    const targetUrl = this.notificationUrl;
    return this.http.delete<any>(`${targetUrl}${url}`);
  }

  // Messaging Methods
  getConversations(page: number = 1, pageSize: number = 20): Observable<any> {
    const url = MessageEndpoints.CONVERSATIONS;
    const targetUrl = this.messageUrl;
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString())
      .set('skipLoader', 'true');
    return this.http.get<any>(`${targetUrl}${url}`, { params }).pipe(
      map(res => {
        // Try to get total unread messages from API first
        const totalUnreadMsg = res.totalUnreadMessages ?? res.total_unread_messages ?? res.totalUnread ?? res.unreadCount ?? res.unread_count;
        if (totalUnreadMsg !== undefined) {
          this.unreadMessagesCount.set(totalUnreadMsg);
        } else {
          const rawData = res.data || res || [];
          const items = Array.isArray(rawData) ? rawData : (rawData.items || []);
          const total = items.reduce((sum: number, conv: any) => {
            const count = conv.unreadCount ?? conv.unread_count ?? conv.unReadCount ?? conv.unread ?? 0;
            return sum + count;
          }, 0);
          this.unreadMessagesCount.set(total);
        }
        return res;
      })
    );
  }

  getConversationMessages(conversationId: string, page: number = 1, pageSize: number = 20): Observable<any> {
    const url = MessageEndpoints.CONVERSATION_MESSAGES.replace('{conversationId}', conversationId);
    const targetUrl = this.messageUrl;
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString())
      .set('skipLoader', 'true');
    return this.http.get<any>(`${targetUrl}${url}`, { params });
  }

  sendMessage(receiverId: string, content: string): Observable<any> {
    const url = MessageEndpoints.SEND_MESSAGE;
    const targetUrl = this.messageUrl;
    return this.http.post<any>(`${targetUrl}${url}`, { receiverId, content });
  }

  sendFile(conversationId: string, file: File): Observable<any> {
    const url = MessageEndpoints.SEND_FILE.replace('{conversationId}', conversationId);
    const targetUrl = this.messageUrl;
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(`${targetUrl}${url}`, formData);
  }

  // Translate utility
  translate(key: string): string {
    const isArabic = this.currentLang() === 'ar';
    const translations: any = {
      'my_courses': isArabic ? 'كورساتي' : 'My Courses',
      'total_students': isArabic ? 'إجمالي الطلاب' : 'Total Students',
      'avg_attendance': isArabic ? 'متوسط الحضور' : 'Avg Attendance',
      'pending_essays': isArabic ? 'أبحاث قيد التصحيح' : 'Pending Essays',
      'good_morning': isArabic ? 'صباح الخير' : 'Good Morning',
      'view_course': isArabic ? 'عرض الكورس' : 'View Course',
      'view_stats': isArabic ? 'عرض الإحصائيات' : 'View Stats',
      'edit_content': isArabic ? 'تعديل المحتوى' : 'Edit Content',
      'grading_queue': isArabic ? 'قائمة التصحيح' : 'Grading Queue',
      'recent_messages': isArabic ? 'الرسائل الأخيرة' : 'Recent Messages',
      'active_curriculum': isArabic ? 'المناهج الدراسية الحالية' : 'Active Curriculum',
      'dashboard': isArabic ? 'لوحة التحكم' : 'Dashboard',
      'attendance': isArabic ? 'الحضور والغياب' : 'Attendance',
      'quizzes': isArabic ? 'الاختبارات' : 'Quizzes',
      'grades': isArabic ? 'الدرجات' : 'Grades',
      'notifications': isArabic ? 'التنبيهات' : 'Notifications',
      'messages': isArabic ? 'الرسائل' : 'Messages',
      'settings': isArabic ? 'الإعدادات' : 'Settings',
      'settings_title': isArabic ? 'إعدادات لوحة التحكم' : 'Dashboard Settings',
      'settings_desc': isArabic ? 'إدارة تفضيلات الحساب وخيارات العرض.' : 'Manage your account preferences and display options.',
      'account_info_desc': isArabic ? 'عرض تفاصيل ملفك الشخصي الأكاديمي.' : 'View your academic profile details.',
      'language_desc': isArabic ? 'اختر لغة العرض المفضلة لديك.' : 'Choose your preferred display language.',
      'logout': isArabic ? 'تسجيل الخروج' : 'Logout',
      'appearance': isArabic ? 'المظهر' : 'Appearance',
      'language': isArabic ? 'اللغة' : 'Language',
      'account_info': isArabic ? 'بيانات الحساب' : 'Account Info',
      'full_name': isArabic ? 'الاسم الكامل' : 'Full Name',
      'email': isArabic ? 'البريد الإلكتروني' : 'Email Address',
      'role': isArabic ? 'الدور' : 'Role',
      'department': isArabic ? 'القسم' : 'Department',
      'user_id': isArabic ? 'كود المستخدم' : 'User ID',
      'update_btn': isArabic ? 'تحديث' : 'Update',
      'dark_mode': isArabic ? 'الوضع الليلي' : 'Dark Mode',
      'light_mode': isArabic ? 'الوضع النهاري' : 'Light Mode',
      'back': isArabic ? 'رجوع' : 'Back',
      'new_chat': isArabic ? 'محادثة جديدة' : 'New Chat',
      'search_conv': isArabic ? 'بحث في المحادثات...' : 'Search conversations...',
      'no_conv_found': isArabic ? 'لا توجد محادثات' : 'No conversations found',
      'type_msg': isArabic ? 'اكتب رسالتك هنا...' : 'Type your message here...',
      'select_conv_desc': isArabic ? 'اختر محادثة من القائمة الجانبية لبدء المراسلة.' : 'Select a conversation from the sidebar to start messaging.',
      'new_chat_title': isArabic ? 'بدء محادثة جديدة' : 'Start New Conversation',
      'search_students': isArabic ? 'البحث عن الطلاب...' : 'Search students...',
      'loading_students': isArabic ? 'جاري تحميل الطلاب...' : 'Loading students...',
      'no_students_found': isArabic ? 'لم يتم العثور على طلاب' : 'No students found',
      'no_notifications': isArabic ? 'لا توجد إشعارات' : 'No notifications',
      'mark_all_read': isArabic ? 'تحديد الكل كمقروء' : 'Mark all as read',
      'view_all_notifications': isArabic ? 'عرض كل الإشعارات' : 'View All Notifications',
      'completed': isArabic ? 'مكتمل' : 'Completed'
    };
    return translations[key] || key;
  }

  /**
   * هات بيانات الملف الشخصي للدكتور الحالي.
   */
  getDoctorProfile(): Observable<any> {
    return this.http.get<any>(`${this.authUrl}/api/v1/auth/doctor/profile?skipLoader=true`);
  }

  /**
   * تحديث بيانات الدكتور (الاسم، الصورة).
   */
  updateDoctorProfile(formData: FormData): Observable<any> {
    return this.http.put<any>(`${this.authUrl}/api/v1/auth/doctor/profile`, formData);
  }

  /**
   * هات بيانات الطالب بالـ ID بتاعه من خدمة الـ Auth
   */
  getStudentDetails(studentId: string): Observable<any> {
    let params = new HttpParams()
      .set('search', studentId)
      .set('page', '1')
      .set('pageSize', '1')
      .set('skipLoader', 'true');

    return this.http.get<any>(`${this.authUrl}/api/v1/auth/admin/users`, { params }).pipe(
      map(res => {
        const data = res?.data || res;
        const users = data?.items || data || [];
        return Array.isArray(users) ? users[0] : (users.items ? users.items[0] : users);
      })
    );
  }
}
