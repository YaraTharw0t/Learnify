import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { AcademicEndpoints } from '../enums/academic-endpoints';
import { ACADEMIC_URL } from '../../Tokens/API-Token';
import { BaseResponse, Course } from '../interfaces/course';
import { Lecture } from '../interfaces/lecture';

@Injectable({
  providedIn: 'root'
})
export class CourseService {

  private http = inject(HttpClient);
  private baseUrl = inject(ACADEMIC_URL);

  /**
   * هات كل الكورسات من الـ API.
   * بنستنى الرد يكون ملفوف في BaseResponse.
   */
  getAllCourses(): Observable<Course[]> {
    return this.http.get<BaseResponse<Course[]>>(`${this.baseUrl}${AcademicEndpoints.COURSES}`).pipe(
      map(res => res.data || [])
    );
  }

  /**
   * هات كورس واحد بس بالـ ID بتاعه.
   */
  getCourseById(id: string): Observable<Course> {
    return this.http.get<BaseResponse<Course>>(`${this.baseUrl}${AcademicEndpoints.COURSES}/${id}`).pipe(
      map(res => res.data)
    );
  }

  /**
   * هات كل المحاضرات لكورس معين.
   */
  getLecturesByCourseId(courseId: string): Observable<Lecture[]> {
    const url = `${this.baseUrl}${AcademicEndpoints.LECTURES.replace('{courseId}', courseId)}`;
    return this.http.get<BaseResponse<Lecture[]>>(url).pipe(
      map(res => res.data || [])
    );
  }

  /**
   * هات تفاصيل محاضرة معينة.
   */
  getLectureDetails(courseId: string, lectureId: string): Observable<Lecture> {
    const url = `${this.baseUrl}${AcademicEndpoints.LECTURE_DETAILS
      .replace('{courseId}', courseId)
      .replace('{lectureId}', lectureId)}`;
    return this.http.get<BaseResponse<Lecture>>(url).pipe(
      map(res => res.data)
    );
  }

  /**
   * هات اللينك أو الداتا بتاعة فيديو المحاضرة.
   */
  getLectureVideo(lectureId: string): Observable<any> {
    const url = `${this.baseUrl}${AcademicEndpoints.LECTURE_VIDEO.replace('{lectureId}', lectureId)}`;
    return this.http.get<BaseResponse<any>>(url).pipe(
      map(res => res.data)
    );
  }

  /**
   * هات اللينك أو الداتا بتاعة الـ PDF بتاع المحاضرة.
   */
  getLecturePdf(lectureId: string): Observable<any> {
    const url = `${this.baseUrl}${AcademicEndpoints.LECTURE_PDF.replace('{lectureId}', lectureId)}`;
    return this.http.get<BaseResponse<any>>(url).pipe(
      map(res => res.data)
    );
  }

  /**
   * علّم على فيديو المحاضرة إنه اتشاف.
   */
  markAsViewed(lectureId: string): Observable<any> {
    const url = `${this.baseUrl}${AcademicEndpoints.LECTURE_VIEWED.replace('{lectureId}', lectureId)}`;
    return this.http.put<BaseResponse<any>>(url, {}).pipe(
      map(res => res.data)
    );
  }

}
