import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { AcademicEndpoints, ExamEndpoints } from '../enums/academic-endpoints';
import { GradeEndpoints } from '../enums/grade-endpoints';
import { ACADEMIC_URL, AUTH_URL, EXAM_URL, GRADE_URL, ATTENDANCE_URL, PROGRESS_URL } from '../../Tokens/API-Token';
import { BaseResponse, Course } from '../interfaces/course';
import { Lecture } from '../interfaces/lecture';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private http = inject(HttpClient);
  private baseUrl = inject(ACADEMIC_URL);
  private authUrl = inject(AUTH_URL);
  private examUrl = inject(EXAM_URL);
  private gradeUrl = inject(GRADE_URL);
  private attendanceUrl = inject(ATTENDANCE_URL);
  private progressUrl = inject(PROGRESS_URL);

  /**
   * هات بيانات الدكتور بالـ ID بتاعه من خدمة الـ Auth
   */
  getDoctorDetails(doctorId: string): Observable<any> {
    let params = new HttpParams()
      .set('search', doctorId)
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

  /**
   * بناء الرابط الكامل للصورة
   */
  getFullImageUrl(path: string | undefined): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    
    // بنشيل أي علامة / في البداية عشان إحنا هنضيفها
    let cleanPath = path.startsWith('/') ? path.substring(1) : path;
    
    // لو المسار أصلاً بيبدأ بـ Uploads، مش بنضيفها تاني
    if (cleanPath.toLowerCase().startsWith('uploads/')) {
      return `${this.baseUrl}/${cleanPath}`;
    }
    
    return `${this.baseUrl}/Uploads/${cleanPath}`;
  }

  handleImageError(event: any) {
    event.target.src = 'https://placehold.co/600x400/7c4dff/ffffff?text=Learnify+Course';
  }

  getAllCourses(): Observable<Course[]> {
    return this.http.get<any>(`${this.baseUrl}${AcademicEndpoints.COURSES}`).pipe(
      map(res => res?.data || res?.items || res || [])
    );
  }

  getCourseById(id: string): Observable<Course> {
    return this.http.get<any>(`${this.baseUrl}${AcademicEndpoints.COURSES}/${id}`).pipe(
      map(res => res?.data || res)
    );
  }

  getCourseInstructor(courseId: string): Observable<any> {
    const url = `${this.baseUrl}/api/v1/academic/courses/${courseId}/instructor`;
    return this.http.get<any>(url).pipe(
      map(res => res?.data || res)
    );
  }

  getLecturesByCourseId(courseId: string): Observable<Lecture[]> {
    const url = `${this.baseUrl}${AcademicEndpoints.LECTURES.replace('{courseId}', courseId)}`;
    return this.http.get<any>(url).pipe(
      map(res => {
        const data = res?.data || res?.items || res;
        return Array.isArray(data) ? data : (data?.items || []);
      })
    );
  }

  getLectureDetails(courseId: string, lectureId: string): Observable<Lecture> {
    const url = `${this.baseUrl}${AcademicEndpoints.LECTURE_DETAILS
      .replace('{courseId}', courseId)
      .replace('{lectureId}', lectureId)}`;
    return this.http.get<any>(url).pipe(
      map(res => res?.data || res)
    );
  }

  // --- Lecture Materials ---

  getLectureVideo(lectureId: string): Observable<any> {
    const url = `${this.baseUrl}${AcademicEndpoints.LECTURE_VIDEO.replace('{lectureId}', lectureId)}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  getLecturePdf(lectureId: string): Observable<any> {
    const url = `${this.baseUrl}${AcademicEndpoints.LECTURE_PDF.replace('{lectureId}', lectureId)}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  markAsViewed(lectureId: string): Observable<any> {
    const url = `${this.progressUrl}${AcademicEndpoints.MARK_VIDEO_WATCHED.replace('{lectureId}', lectureId)}`;
    return this.http.put<any>(url, {}).pipe(map(res => res?.data || res));
  }

  markPdfAsViewed(lectureId: string): Observable<any> {
    const url = `${this.progressUrl}${AcademicEndpoints.MARK_PDF_VIEWED.replace('{lectureId}', lectureId)}`;
    return this.http.put<any>(url, {}).pipe(map(res => res?.data || res));
  }

  getCourseProgress(courseId: string): Observable<any> {
    const url = `${this.progressUrl}${AcademicEndpoints.COURSE_PROGRESS.replace('{courseId}', courseId)}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  getLectureProgress(lectureId: string): Observable<any> {
    const url = `${this.progressUrl}${AcademicEndpoints.LECTURE_PROGRESS.replace('{lectureId}', lectureId)}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  // --- Assignments ---

  getLectureAssignment(lectureId: string): Observable<any> {
    const url = `${this.baseUrl}${AcademicEndpoints.LECTURE_ASSIGNMENT.replace('{lectureId}', lectureId)}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  submitAssignmentFile(assignmentId: string, file: File): Observable<any> {
    const url = `/api/v1/academic/assignments/${assignmentId}/submit`;
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(`${this.baseUrl}${url}`, formData).pipe(map(res => res?.data || res));
  }

  submitAssignmentUrl(assignmentId: string, projectUrl: string): Observable<any> {
    const url = `/api/v1/academic/assignments/${assignmentId}/submit-url`;
    return this.http.post<any>(`${this.baseUrl}${url}`, { url: projectUrl }).pipe(map(res => res?.data || res));
  }

  getAssignmentStatus(assignmentId: string): Observable<any> {
    const url = `/api/v1/academic/assignments/${assignmentId}/status`;
    return this.http.get<any>(`${this.baseUrl}${url}`).pipe(map(res => res?.data || res));
  }

  downloadFile(fileUrl: string): Observable<Blob> {
    // بنستخدم HttpClient عشان نبعت الـ Header (الـ Interceptor هيضيفه لوحده)
    return this.http.get(fileUrl, { responseType: 'blob' });
  }

  // --- Attendance ---

  getLectureAttendanceStatus(lectureId: string): Observable<any> {
    const url = `${this.attendanceUrl}${AcademicEndpoints.LECTURE_ATTENDANCE_STATUS.replace('{lectureId}', lectureId)}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  registerAttendance(lectureId: string, code: string): Observable<any> {
    const url = `${this.attendanceUrl}${AcademicEndpoints.LECTURE_ATTENDANCE_REGISTER.replace('{lectureId}', lectureId)}`;
    return this.http.post<any>(url, { code }).pipe(map(res => res?.data || res));
  }

  getCourseAttendancePercentage(courseId: string): Observable<any> {
    const url = `${this.attendanceUrl}${AcademicEndpoints.COURSE_ATTENDANCE_PERCENT.replace('{courseId}', courseId)}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  // --- Quizzes (Exam Service) ---

  getLectureQuiz(lectureId: string): Observable<any> {
    const url = `${this.examUrl}${ExamEndpoints.LECTURE_QUIZ.replace('{lectureId}', lectureId)}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  getQuizStatus(lectureId: string): Observable<any> {
    const url = `${this.examUrl}${ExamEndpoints.QUIZ_STATUS.replace('{lectureId}', lectureId)}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  getQuizStatusById(quizId: string): Observable<any> {
    const url = `${this.examUrl}${ExamEndpoints.QUIZ_STATUS_BY_ID.replace('{quizId}', quizId)}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  submitQuiz(lectureId: string, payload: any): Observable<any> {
    const url = `${this.examUrl}${ExamEndpoints.QUIZ_SUBMIT.replace('{lectureId}', lectureId)}`;
    return this.http.post<any>(url, payload).pipe(map(res => res?.data || res));
  }

  getQuizResult(lectureId: string): Observable<any> {
    const url = `${this.examUrl}${ExamEndpoints.QUIZ_RESULT.replace('{lectureId}', lectureId)}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  getQuizReview(lectureId: string): Observable<any> {
    const url = `${this.examUrl}${ExamEndpoints.QUIZ_REVIEW.replace('{lectureId}', lectureId)}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  // --- Grades (Grade Service) ---

  getMyCoursesGrades(): Observable<any> {
    const url = `${this.gradeUrl}/api/v1/grade/my-courses`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  getMidtermGrade(courseId: string): Observable<any> {
    const url = `${this.gradeUrl}${GradeEndpoints.STUDENT_MIDTERM.replace('{courseId}', courseId)}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  getFinalGrade(courseId: string): Observable<any> {
    const url = `${this.gradeUrl}${GradeEndpoints.STUDENT_FINAL.replace('{courseId}', courseId)}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }

  getGPA(): Observable<any> {
    const url = `${this.gradeUrl}${GradeEndpoints.STUDENT_GPA}`;
    return this.http.get<any>(url).pipe(map(res => res?.data || res));
  }
}
