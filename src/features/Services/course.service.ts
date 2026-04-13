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
   * Fetch all courses from the API.
   * Expects response wrapped in BaseResponse.
   */
  getAllCourses(): Observable<Course[]> {
    return this.http.get<BaseResponse<Course[]>>(`${this.baseUrl}${AcademicEndpoints.COURSES}`).pipe(
      map(res => res.data || [])
    );
  }

  /**
   * Fetch a single course by its ID.
   */
  getCourseById(id: string): Observable<Course> {
    return this.http.get<BaseResponse<Course>>(`${this.baseUrl}${AcademicEndpoints.COURSES}/${id}`).pipe(
      map(res => res.data)
    );
  }

  /**
   * Fetch all lectures for a specific course.
   */
  getLecturesByCourseId(courseId: string): Observable<Lecture[]> {
    const url = `${this.baseUrl}${AcademicEndpoints.LECTURES.replace('{courseId}', courseId)}`;
    return this.http.get<BaseResponse<Lecture[]>>(url).pipe(
      map(res => res.data || [])
    );
  }

  /**
   * Fetch details for a specific lecture.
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
   * Get lecture video URL/Data.
   */
  getLectureVideo(lectureId: string): Observable<any> {
    const url = `${this.baseUrl}${AcademicEndpoints.LECTURE_VIDEO.replace('{lectureId}', lectureId)}`;
    return this.http.get<BaseResponse<any>>(url).pipe(
      map(res => res.data)
    );
  }

  /**
   * Get lecture PDF URL/Data.
   */
  getLecturePdf(lectureId: string): Observable<any> {
    const url = `${this.baseUrl}${AcademicEndpoints.LECTURE_PDF.replace('{lectureId}', lectureId)}`;
    return this.http.get<BaseResponse<any>>(url).pipe(
      map(res => res.data)
    );
  }

  /**
   * Mark a lecture video as viewed.
   */
  markAsViewed(lectureId: string): Observable<any> {
    const url = `${this.baseUrl}${AcademicEndpoints.LECTURE_VIEWED.replace('{lectureId}', lectureId)}`;
    return this.http.put<BaseResponse<any>>(url, {}).pipe(
      map(res => res.data)
    );
  }

}
