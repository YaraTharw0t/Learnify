import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AdminCourseCatalogs } from '../interfaces/admin-course-catalogs';
import { FeatureEndpoint } from '../enums/endpoint';
import { BASE_URL_MAIN } from '../base/baseurl';

@Injectable({
  providedIn: 'root',
})
export class AdminCourseCatalogsService {
  private http = inject(HttpClient);
  private baseUrl = inject(BASE_URL_MAIN);

  getAllCourseCatalogs(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}${FeatureEndpoint.ADMIN_COURSE_CATALOGS}`);
  }
}
