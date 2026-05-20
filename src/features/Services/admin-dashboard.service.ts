import { inject, Injectable, signal, effect } from '@angular/core';
import { AdminEndpoints } from '../enums/admin-endpoints';
import { HttpClient, HttpParams } from '@angular/common/http';
import { AdminReportingResponse, UsersResponse, CreateStudentPayload, CreateDoctorPayload, CreateAdminPayload, GenericApiResponse, SendNotificationPayload } from '../interfaces/admin-dashboard';
import { map, Observable } from 'rxjs';
import { AUTH_URL, REPORTING_URL, NOTIFICATION_URL, ACADEMIC_URL } from '../../Tokens/API-Token';

@Injectable({
  providedIn: 'root',
})
export class AdminDashboardService {
  private http = inject(HttpClient);
  private baseUrl = inject(AUTH_URL);
  private reportingUrl = inject(REPORTING_URL);
  private notificationUrl = inject(NOTIFICATION_URL);
  private academicUrl = inject(ACADEMIC_URL);
  
  getHttp() { return this.http; }

  // --- قاموس الترجمة المركزي ---
  private translations: any = {
    'en': {
      // Navigation
      'dashboard': 'Dashboard',
      'users': 'Users',
      'courses': 'Courses',
      'department': 'Department',
      'notifications': 'Notifications',
      'settings': 'Settings',
      'logout': 'Logout',
      'search': 'Search...',
      
      // Dashboard Stats
      'total_students': 'Total Students',
      'total_doctors': 'Total Doctors',
      'active_courses': 'Active Courses',
      'new_enrollments': 'New Enrollments',
      'view_all': 'View All',
      
      // User Management
      'add_student': 'Add Student',
      'add_doctor': 'Add Doctor',
      'add_admin': 'Add Admin',
      'name': 'Name',
      'email': 'Email',
      'role': 'Role',
      'status': 'Status',
      'joined': 'Joined At',
      'actions': 'Actions',
      'active': 'Active',
      'inactive': 'Inactive',
      
      // Settings Page
      'general_settings': 'General Settings',
      'settings_desc': 'Manage Your Account Preferences And Application Environment.',
      'account_info': 'Account Information',
      'account_info_desc': 'Manage Your Personal Profile And Identity',
      'appearance': 'Appearance',
      'appearance_desc': 'Customize How Learnify Looks On Your Screen',
      'language': 'Language',
      'language_desc': 'Select Your Preferred Interface Language',
      'change_email': 'Change Email',
      'new_email_placeholder': 'Enter New Email Address',
      'update_btn': 'Update',
      'change_role': 'Change User Role',
      'change_role_desc': 'Promote or demote users across the system',
      'full_name': 'Full Name',
      'user_id': 'User ID',
      'joined_date': 'Joined Date',
      'users_management': 'Users Management',
      'users_management_desc': 'Manage permissions, roles, and profiles for the entire Learnify University ecosystem from a single administrative hub.',
      'search_users_placeholder': 'Search by name, email, or ID...',
      'all_roles': 'All Roles',
      'all_status': 'All Status',
      'reset_filters': 'Reset Filters',
      'growth_matrix': 'Growth Matrix',
      'verified_accounts': 'Verified Accounts',
      'pending_restrictions': 'Pending Restrictions',
      'new_registrations': 'New Registrations',
      'create_course': 'Create Course',
      'enrolled_students': 'Enrolled Students',
      'notifications_centre': 'Notifications Centre',
      'notifications_desc': 'Send targeted notifications to students, doctors, or administrators.',
      'recipient_user': 'Recipient User',
      'select_recipient': 'Select a recipient',
      'notification_title': 'Notification Title',
      'enter_title': 'Enter a descriptive title',
      'message_content': 'Message Content',
      'write_message': 'Write your message here...',
      'send_notification': 'Send Notification',
      'profile': 'Profile',
      'enrollment_trends': 'Enrollment Trends',
      'academic_year': 'Academic Year',
      'attendance_avg': 'Attendance Avg',
      'no_data': 'No data available',
      'active_personnel': 'Active personnel',
      'available_students': 'Available to students',
      'new_this_month': 'New this month',
      'enrollment_tracking': 'Enrollment Tracking',
      'enrollment_desc': 'Analyze course performance and student engagement',
      'monthly': 'Monthly',
      'semester': 'Semester',
      'attendance_percentage': 'Attendance Percentage (%)',
      'unknown_course': 'Unknown Course',
      'enrollments_tab': 'Enrollments',
      'attendance_tab': 'Attendance',
      'course_enrollments': 'Course Enrollments',
      'attendance_tracking': 'Attendance Tracking',
      'enrollments_tab_desc': 'Track the number of students enrolled in each course.',
      'attendance_tab_desc': 'Monitor courses with the lowest student attendance rates.',
      'no_absences': 'No Absences Recorded',
      'no_data_available': 'No Data Available',
      'recent_users': 'Recently Added Users',
      'manage_access': 'Manage latest system access and account status',
      'refresh_list': 'Refresh List',
      'account_access': 'Account Access',
      'dashboard_overview': 'Dashboard Overview',
      'system_overview': 'System Overview',
      'system_desc': 'Real-time performance metrics for Learnify University',
      'download_report': 'Download Report',
      'new_management': 'New Management',
      'inbox': 'Inbox',
      'compose': 'Compose',
      'mark_read': 'Mark as Read',
      'delete': 'Delete',
      'no_notifications': 'No notifications yet',
      'unread': 'Unread',
      'read': 'Read',
      'mark_all_read': 'Mark All as Read',
      'manage_lectures': 'Manage Lectures',
      'manage_schedule': 'Manage Schedule',
      'add_lecture': 'Add New Lecture',
      'edit_lecture': 'Edit Lecture',
      'update_lecture': 'Update Lecture',
      'lecture_title': 'Lecture Title',
      'order': 'Order',
      'upload_thumb': 'Upload Thumbnail',
      'schedule_type': 'Schedule Type',
      'save_schedule': 'Save Schedule',
      'general_schedule': 'General Class Schedule',
      'midterm_schedule': 'Midterm Exam Schedule',
      'cancel': 'Cancel',
      'upload_msg': 'Click to upload or drag and drop',
      'selected': 'Selected',
      'select_all': 'Select All',
      'deselect_all': 'Deselect All',
      'enroll_selected': 'Enroll Selected'
    },
    'ar': {
      // التنقل
      'dashboard': 'لوحة التحكم',
      'users': 'المستخدمين',
      'courses': 'الكورسات',
      'department': 'القسم',
      'notifications': 'التنبيهات',
      'settings': 'الإعدادات',
      'logout': 'تسجيل الخروج',
      'search': 'بحث...',
      
      // إحصائيات لوحة التحكم
      'total_students': 'إجمالي الطلاب',
      'total_doctors': 'إجمالي الدكاترة',
      'active_courses': 'الكورسات النشطة',
      'new_enrollments': 'التسجيلات الجديدة',
      'view_all': 'عرض الكل',
      
      // إدارة المستخدمين
      'add_student': 'إضافة طالب',
      'add_doctor': 'إضافة دكتور',
      'add_admin': 'إضافة أدمن',
      'name': 'الاسم',
      'email': 'البريد الإلكتروني',
      'role': 'الصلاحية',
      'status': 'الحالة',
      'joined': 'تاريخ الانضمام',
      'actions': 'الإجراءات',
      'active': 'نشط',
      'inactive': 'غير نشط',
      
      // صفحة الإعدادات
      'general_settings': 'الإعدادات العامة',
      'settings_desc': 'إدارة تفضيلات حسابك وبيئة التطبيق الخاصة بك.',
      'account_info': 'معلومات الحساب',
      'account_info_desc': 'إدارة ملفك الشخصي وهويتك',
      'appearance': 'المظهر',
      'appearance_desc': 'تخصيص شكل Learnify على شاشتك',
      'language': 'اللغة',
      'language_desc': 'اختر لغة واجهة المستخدم المفضلة لديك',
      'user_id_placeholder': 'أدخل رقم المستخدم (ID)',
      'new_email_placeholder': 'أدخل البريد الإلكتروني الجديد',
      'update_btn': 'تحديث',
      'change_role': 'تغيير رتبة المستخدم',
      'change_role_desc': 'ترقية أو تخفيض رتب المستخدمين في النظام',
      'full_name': 'الاسم الكامل',
      'user_id': 'رقم المستخدم',
      'joined_date': 'تاريخ الانضمام',
      'users_management': 'إدارة المستخدمين',
      'users_management_desc': 'إدارة الأذونات والأدوار والملفات الشخصية لنظام Learnify بالكامل من مركز إداري واحد.',
      'search_users_placeholder': 'ابحث بالاسم، البريد الإلكتروني أو الرقم...',
      'all_roles': 'جميع الأدوار',
      'all_status': 'جميع الحالات',
      'reset_filters': 'إعادة ضبط الفلاتر',
      'growth_matrix': 'مصفوفة النمو',
      'verified_accounts': 'الحسابات الموثقة',
      'pending_restrictions': 'قيود معلقة',
      'new_registrations': 'تسجيلات جديدة',
      'create_course': 'إنشاء كورس',
      'enrolled_students': 'طالب مسجل',
      'notifications_centre': 'مركز التنبيهات',
      'notifications_desc': 'إرسال تنبيهات مستهدفة للطلاب أو الدكاترة أو المديرين.',
      'recipient_user': 'المستخدم المستلم',
      'select_recipient': 'اختر المستلم',
      'notification_title': 'عنوان التنبيه',
      'enter_title': 'أدخل عنواناً وصفياً',
      'message_content': 'محتوى الرسالة',
      'write_message': 'اكتب رسالتك هنا...',
      'send_notification': 'إرسال التنبيه',
      'profile': 'الملف الشخصي',
      'enrollment_trends': 'اتجاهات التسجيل',
      'academic_year': 'العام الأكاديمي',
      'attendance_avg': 'معدل الحضور',
      'no_data': 'لا توجد بيانات',
      'active_personnel': 'طاقم نشط',
      'available_students': 'متاح للطلاب',
      'new_this_month': 'جديد هذا الشهر',
      'enrollment_tracking': 'تتبع التسجيل',
      'enrollment_desc': 'تحليل أداء الكورس وتفاعل الطلاب',
      'monthly': 'شهري',
      'semester': 'فصلي',
      'attendance_percentage': 'نسبة الحضور (%)',
      'unknown_course': 'كورس غير معروف',
      'enrollments_tab': 'التسجيل',
      'attendance_tab': 'الغياب',
      'course_enrollments': 'التسجيل في الكورسات',
      'attendance_tracking': 'متابعة الغياب',
      'enrollments_tab_desc': 'تابع عدد الطلبة المسجلين في كل كورس من كورسات الجامعة.',
      'attendance_tab_desc': 'راقب الكورسات اللي بتعاني من أعلى نسب غياب للطلبة.',
      'no_absences': 'لا يوجد كورسات بها غياب',
      'no_data_available': 'لا يوجد بيانات',
      'recent_users': 'أحدث المستخدمين المضافين',
      'manage_access': 'إدارة الوصول إلى النظام وحالة الحساب',
      'refresh_list': 'تحديث القائمة',
      'account_access': 'الوصول للحساب',
      'dashboard_overview': 'نظرة عامة على لوحة التحكم',
      'system_overview': 'نظرة عامة على النظام',
      'system_desc': 'مقاييس الأداء في الوقت الفعلي لجامعة Learnify',
      'download_report': 'تحميل التقرير',
      'new_management': 'إدارة جديدة',
      'inbox': 'صندوق الوارد',
      'compose': 'إرسال تنبيه',
      'mark_read': 'تعيين كمقروء',
      'delete': 'حذف',
      'no_notifications': 'لا توجد تنبيهات حالياً',
      'unread': 'غير مقروء',
      'read': 'مقروء',
      'mark_all_read': 'تعليم الكل كمقروء',
      'manage_lectures': 'إدارة المحاضرات',
      'manage_schedule': 'إدارة الجداول',
      'add_lecture': 'إضافة محاضرة جديدة',
      'edit_lecture': 'تعديل المحاضرة',
      'update_lecture': 'تحديث المحاضرة',
      'lecture_title': 'عنوان المحاضرة',
      'order': 'الترتيب',
      'upload_thumb': 'رفع صورة مصغرة',
      'schedule_type': 'نوع الجدول',
      'save_schedule': 'حفظ الجدول',
      'general_schedule': 'الجدول الدراسي العام',
      'midterm_schedule': 'جدول امتحانات الميدترم',
      'cancel': 'إلغاء',
      'upload_msg': 'اضغط للرفع أو اسحب الملف هنا',
      'selected': 'تم اختيارهم',
      'select_all': 'اختيار الكل',
      'deselect_all': 'إلغاء اختيار الكل',
      'enroll_selected': 'تسجيل الطلاب المختارين',
      'enrolling': 'جاري التسجيل...'
    }
  };

  // --- نظام إدارة الثيم المركزي ---
  public isDarkMode = signal<boolean>(
    typeof window !== 'undefined' ? localStorage.getItem('theme') === 'dark' : false
  );

  // --- نظام إدارة اللغة المركزي ---
  public currentLang = signal<string>(
    typeof window !== 'undefined' ? localStorage.getItem('lang') || 'en' : 'en'
  );

  public currentUser = signal<any>(
    typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('userData') || '{}') : {}
  );

  // --- عداد التنبيهات غير المقروءة ---
  public unreadCount = signal<number>(0);

  constructor() {
    // مراقبة الثيم
    effect(() => {
      if (typeof window !== 'undefined') {
        const dark = this.isDarkMode();
        localStorage.setItem('theme', dark ? 'dark' : 'light');
        
        if (dark) {
          document.documentElement.classList.add('dark-mode');
          document.body.classList.add('dark-mode');
        } else {
          document.documentElement.classList.remove('dark-mode');
          document.body.classList.remove('dark-mode');
        }
      }
    });

    // مراقبة اللغة والاتجاه (RTL/LTR)
    effect(() => {
      if (typeof window !== 'undefined') {
        const lang = this.currentLang();
        localStorage.setItem('lang', lang);
        
        if (lang === 'ar') {
          document.documentElement.dir = 'rtl';
          document.documentElement.lang = 'ar';
          document.body.classList.add('rtl-mode');
        } else {
          document.documentElement.dir = 'ltr';
          document.documentElement.lang = 'en';
          document.body.classList.remove('rtl-mode');
        }
      }
    });
  }

  toggleDarkMode() {
    this.isDarkMode.update(v => !v);
  }

  setLanguage(lang: string) {
    this.currentLang.set(lang);
  }

  // وظيفة الترجمة الذكية
  translate(key: string): string {
    const lang = this.currentLang();
    return this.translations[lang]?.[key] || key;
  }

  /**
   * Helper to ensure full image URL for courses/lectures
   */
  getFullImageUrl(url: string | undefined): string {
    if (!url || url === 'default-course.png' || url === 'string') {
      return 'https://placehold.co/600x400/6366f1/ffffff?text=Course';
    }
    
    if (url.startsWith('http://academic.learnefy.tech')) {
      url = url.replace('http://', 'https://');
    }

    if (url.startsWith('http')) return url;
    
    // Clean path
    let cleanPath = url.trim();
    if (cleanPath.startsWith('./')) cleanPath = cleanPath.substring(2);
    if (cleanPath.startsWith('/')) cleanPath = cleanPath.substring(1);

    if (cleanPath.toLowerCase().startsWith('uploads/')) {
      return `${this.academicUrl}/${cleanPath}`;
    }

    return `${this.academicUrl}/Uploads/${cleanPath}`;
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

    const cleanBase = this.baseUrl.endsWith('/') ? this.baseUrl.slice(0, -1) : this.baseUrl;
    
    if (cleanPath.toLowerCase().startsWith('uploads/')) {
      return `${cleanBase}/${cleanPath}`;
    }
    return `${cleanBase}/Uploads/${cleanPath}`;
  }

  /**
   * هات كل اليوزرات من الـ API.
   */
  getAllUsers(page: number, pageSize: number, search?: string, skipLoader: boolean = false): Observable<UsersResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (search) {
      params = params.set('search', search);
    }
    
    if (skipLoader) {
      params = params.set('skipLoader', 'true');
    }

    return this.http.get<UsersResponse>(`${this.baseUrl}${AdminEndpoints.GET_ALL_USERS}`, { params }).pipe(
      map(res => res)
    );
  }

  /**
   * هات إحصائيات تقارير الأدمن.
   */
  getAdminReporting(skipLoader: boolean = true): Observable<AdminReportingResponse> {
    let params = new HttpParams();
    if (skipLoader) {
      params = params.set('skipLoader', 'true');
    }
    return this.http.get<AdminReportingResponse>(`${this.reportingUrl}${AdminEndpoints.ADMIN_REPORTING}`, { params }).pipe(
      map(res => res)
    );
  }

  /**
   * تغيير حالة المستخدم (تفعيل/تعطيل).
   */
  toggleUserStatus(userId: string, enable: boolean): Observable<any> {
    const params = new HttpParams().set('enable', enable.toString());
    return this.http.put(`${this.baseUrl}${AdminEndpoints.TOGGLE_STATUS}/${userId}/toggle-status`, {}, { params });
  }

  /**
   * إضافة طالب جديد للنظام.
   */
  createStudent(payload: CreateStudentPayload): Observable<GenericApiResponse> {
    return this.http.post<GenericApiResponse>(`${this.baseUrl}${AdminEndpoints.CREATE_STUDENT}`, payload);
  }

  /**
   * إضافة دكتور جديد للنظام.
   */
  createDoctor(payload: CreateDoctorPayload): Observable<GenericApiResponse> {
    return this.http.post<GenericApiResponse>(`${this.baseUrl}${AdminEndpoints.CREATE_DOCTOR}`, payload);
  }

  /**
   * إضافة أدمن جديد للنظام.
   */
  createAdmin(payload: CreateAdminPayload): Observable<GenericApiResponse> {
    return this.http.post<GenericApiResponse>(`${this.baseUrl}${AdminEndpoints.CREATE_ADMIN}`, payload);
  }

  /**
   * تغيير صلاحية المستخدم (SuperAdmin فقط).
   */
  changeUserRole(userId: string, newRole: string): Observable<GenericApiResponse> {
    const payload = { userId, newRole };
    return this.http.put<GenericApiResponse>(`${this.baseUrl}${AdminEndpoints.CHANGE_ROLE}`, payload);
  }

  /**
   * إرسال تنبيه لمستخدم معين.
   */
  sendNotification(payload: SendNotificationPayload): Observable<GenericApiResponse> {
    return this.http.post<GenericApiResponse>(`${this.notificationUrl}${AdminEndpoints.SEND_NOTIFICATION}`, payload);
  }

  /**
   * حذف مستخدم من النظام.
   */
  deleteUser(userId: string): Observable<GenericApiResponse> {
    return this.http.delete<GenericApiResponse>(`${this.baseUrl}${AdminEndpoints.DELETE_USER}/${userId}`);
  }

  /**
   * تحديث إيميل المستخدم.
   */
  updateUserEmail(userId: string, newEmail: string): Observable<GenericApiResponse> {
    const payload = { userId, newEmail };
    return this.http.put<GenericApiResponse>(`${this.baseUrl}${AdminEndpoints.UPDATE_EMAIL}/${userId}/email`, payload);
  }

  /**
   * هات التنبيهات الخاصة بالمستخدم الحالي.
   */
  getNotifications(page: number = 1, pageSize: number = 10, skipLoader: boolean = true): Observable<any> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
      
    if (skipLoader) {
      params = params.set('skipLoader', 'true');
    }

    return this.http.get<any>(`${this.notificationUrl}${AdminEndpoints.NOTIFICATIONS}`, { params }).pipe(
      map(res => {
        if (page === 1) {
          const unread = res.data?.items?.filter((n: any) => !n.isRead).length || 0;
          this.unreadCount.set(unread);
        }
        return res;
      })
    );
  }

  /**
   * تعليم تنبيه كـ "مقروء".
   */
  markNotificationRead(notificationId: string): Observable<any> {
    return this.http.put(`${this.notificationUrl}${AdminEndpoints.NOTIFICATIONS}/${notificationId}/read`, {}).pipe(
      map(r => {
        this.unreadCount.update(c => Math.max(0, c - 1));
        return r;
      })
    );
  }

  /**
   * تعليم كل التنبيهات كـ "مقروءة".
   */
  markAllNotificationsRead(): Observable<any> {
    return this.http.put(`${this.notificationUrl}${AdminEndpoints.NOTIFICATIONS}/read-all`, {}).pipe(
      map(res => {
        this.unreadCount.set(0);
        return res;
      })
    );
  }

  /**
   * مسح تنبيه.
   */
  deleteNotification(notificationId: string): Observable<any> {
    return this.http.delete(`${this.notificationUrl}${AdminEndpoints.NOTIFICATIONS}/${notificationId}`);
  }

  /**
   * هات تقرير مفصل عن طالب معين.
   */
  getStudentReport(studentId: string): Observable<any> {
    return this.http.get<any>(`${this.reportingUrl}${AdminEndpoints.STUDENT_REPORT}/${studentId}?skipLoader=true`);
  }

  /**
   * هات إحصائيات مفصلة عن كورس معين.
   */
  getCourseStats(courseId: string): Observable<any> {
    return this.http.get<any>(`${this.reportingUrl}${AdminEndpoints.COURSE_STATS}/${courseId}/stats?skipLoader=true`);
  }

  /**
   * هات كل الأقسام الموجودة.
   */
  getDepartments(skipLoader: boolean = true): Observable<any> {
    let params = new HttpParams();
    if (skipLoader) {
      params = params.set('skipLoader', 'true');
    }
    return this.http.get<any>(`${this.academicUrl}${AdminEndpoints.DEPARTMENTS}`, { params }).pipe(
      map(res => res)
    );
  }

  getAllCourses(): Observable<any> {
    return this.http.get<any>(`${this.academicUrl}${AdminEndpoints.COURSES}?skipLoader=true`);
  }

  getDepartmentDetails(departmentId: string): Observable<any> {
    return this.http.get<any>(`${this.academicUrl}${AdminEndpoints.DEPARTMENTS}/${departmentId}?skipLoader=true`);
  }

  createDepartment(payload: any): Observable<GenericApiResponse> {
    return this.http.post<GenericApiResponse>(`${this.academicUrl}${AdminEndpoints.DEPARTMENTS}`, payload);
  }

  syncDepartmentEnrollments(departmentId: string): Observable<GenericApiResponse> {
    return this.http.post<GenericApiResponse>(`${this.academicUrl}${AdminEndpoints.SYNC_ENROLLMENTS}/${departmentId}/enrollments/sync`, {});
  }

  createCourse(payload: any): Observable<GenericApiResponse> {
    return this.http.post<GenericApiResponse>(`${this.academicUrl}${AdminEndpoints.CREATE_COURSE}`, payload);
  }

  updateCourse(courseId: string, payload: any): Observable<GenericApiResponse> {
    return this.http.put<GenericApiResponse>(`${this.academicUrl}${AdminEndpoints.COURSES}/${courseId}`, payload);
  }

  deleteCourse(courseId: string): Observable<GenericApiResponse> {
    return this.http.delete<GenericApiResponse>(`${this.academicUrl}${AdminEndpoints.COURSES}/${courseId}`);
  }

  enrollStudentsInCourse(courseId: string, payload: any): Observable<GenericApiResponse> {
    return this.http.post<GenericApiResponse>(`${this.academicUrl}${AdminEndpoints.ENROLL_STUDENTS}/${courseId}/enroll`, payload);
  }

  // --- Lecture Management (Admin) ---
  
  getCourseLectures(courseId: string): Observable<any> {
    return this.http.get<any>(`${this.academicUrl}/api/v1/academic/admin/courses/${courseId}/lectures?skipLoader=true`);
  }

  getCourseStudentsDetails(courseId: string): Observable<any> {
    return this.http.get<any>(`${this.academicUrl}${AdminEndpoints.STUDENTS_DETAILS}/${courseId}/students-details?skipLoader=true`);
  }

  addLecture(courseId: string, formData: FormData): Observable<GenericApiResponse> {
    return this.http.post<GenericApiResponse>(`${this.academicUrl}${AdminEndpoints.COURSE_LECTURES}/${courseId}/lectures`, formData);
  }

  updateLecture(lectureId: string, formData: FormData): Observable<GenericApiResponse> {
    return this.http.put<GenericApiResponse>(`${this.academicUrl}${AdminEndpoints.LECTURES}/${lectureId}`, formData);
  }

  deleteLecture(lectureId: string): Observable<any> {
    return this.http.delete<any>(`${this.academicUrl}${AdminEndpoints.LECTURES}/${lectureId}`);
  }

  // --- Assignment Management (Admin) ---
  createAssignment(payload: { lectureId: string, title: string, description: string, deadline: string, requiresFile: boolean, requiresUrl: boolean }): Observable<any> {
    return this.http.post<any>(`${this.academicUrl}/api/v1/academic/admin/assignments`, payload);
  }

  toggleAssignmentStatus(assignmentId: string): Observable<any> {
    return this.http.put<any>(`${this.academicUrl}/api/v1/academic/admin/assignments/${assignmentId}/toggle`, {});
  }

  // --- Exam Management (Admin) ---
  private examUrl = 'https://exam.learnefy.tech'; // Or inject EXAM_URL

  createQuiz(lectureId: string, courseId: string, timeLimitInMinutes: number, maxAttempts: number): Observable<any> {
    return this.http.post<any>(`${this.examUrl}/api/v1/exam/admin/lectures/${lectureId}/quiz`, { courseId, timeLimitInMinutes, maxAttempts });
  }

  // --- Schedule Management (Admin) ---
  uploadSchedule(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.academicUrl}/api/v1/academic/admin/schedule`, formData);
  }

  /**
   * Handle image loading errors
   */
  public handleImageError(event: any) {
    const currentSrc = event.target.src;
    if (currentSrc.includes('/Uploads/')) {
        const newSrc = currentSrc.replace('/Uploads/', '/api/v1/academic/uploads/');
        if (newSrc !== currentSrc) {
            event.target.src = newSrc;
            return;
        }
    }
    event.target.src = 'https://placehold.co/600x400/f1f5f9/6366f1?text=Image+Not+Found';
    event.target.style.objectFit = 'cover';
  }

  /**
   * هات بيانات الملف الشخصي للأدمن الحالي.
   */
  getAdminProfile(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/api/v1/auth/admin/profile?skipLoader=true`);
  }

  /**
   * تحديث بيانات الأدمن (الاسم، الصورة).
   */
  updateAdminProfile(formData: FormData): Observable<GenericApiResponse> {
    return this.http.put<GenericApiResponse>(`${this.baseUrl}/api/v1/auth/admin/profile`, formData);
  }
}
