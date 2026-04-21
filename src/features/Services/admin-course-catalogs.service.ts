import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AdminEndpoints } from '../enums/admin-endpoints';
import { ACADEMIC_URL } from '../../Tokens/API-Token';

@Injectable({
  providedIn: 'root',
})
export class AdminCourseCatalogsService {
  private http = inject(HttpClient);
  private baseUrl = inject(ACADEMIC_URL);

  getAllCourseCatalogs(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}${AdminEndpoints.COURSE_CATALOGS}`);
  }

  /**
   * إنشاء كورس جديد باستعمال FormData
   */
  createCourse(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}${AdminEndpoints.CREATE_COURSE}`, formData);
  }
}
