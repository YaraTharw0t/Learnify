// import { Injectable, inject } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { Observable, map } from 'rxjs';
// import { BASE_URL_MAIN } from '../base/baseurl';
// import { FeatureEndpoint } from '../enums/endpoint';
// import { CourseAdaptorService } from '../adaptorservices/course-adaptor.service';
// import { BaseResponse } from '../interfaces/base-response';
// import { CourseListResponse } from '../interfaces/course';

// @Injectable({
//   providedIn: 'root'
// })
// export class CourseService {

//   private http = inject(HttpClient);
//   private baseUrl = inject(BASE_URL_MAIN);
//   private adaptor = inject(CourseAdaptorService);

//   constructor() { }

//   // getAllCourses(): Observable<CourseListResponse> {
//   //   return this.http.get<BaseResponse<any>>(`${this.baseUrl}${FeatureEndpoint.COURSES}`).pipe(
//   //     map(response => this.adaptor.adapt(response))
//   //   );
//   // }

//   // getCourseById(id: string): Observable<any> {
//   //   return this.http.get<BaseResponse<any>>(`${this.baseUrl}${FeatureEndpoint.COURSES}/${id}`).pipe(
//   //     map(response => response.data)
//   //   );
//   // }
// }
