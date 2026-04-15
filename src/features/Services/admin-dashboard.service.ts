import { inject, Injectable } from '@angular/core';
import { AdminEndpoints } from '../enums/admin-endpoints';
import { HttpClient, HttpParams } from '@angular/common/http';
import { AdminReportingResponse, UsersResponse } from '../interfaces/admin-dashboard';
import { map, Observable } from 'rxjs';
import { AUTH_URL, REPORTING_URL } from '../../Tokens/API-Token';

@Injectable({
  providedIn: 'root',
})
export class AdminDashboardService {
  private http = inject(HttpClient);
  private baseUrl = inject(AUTH_URL);
  private reportingUrl = inject(REPORTING_URL);

  /**
   * هات كل اليوزرات من الـ API.
   * بنستنى الرد يكون ملفوف في BaseResponse.
   */
  getAllUsers(page: number, pageSize: number, search?: string): Observable<UsersResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<UsersResponse>(`${this.baseUrl}${AdminEndpoints.GET_ALL_USERS}`, { params }).pipe(
      map(res => res)
    );
  }

  /**
   * هات إحصائيات تقارير الأدمن.
   */
  getAdminReporting(): Observable<AdminReportingResponse> {
    return this.http.get<AdminReportingResponse>(`${this.reportingUrl}${AdminEndpoints.ADMIN_REPORTING}`).pipe(
      map(res => res)
    );
  }

  /**
   * تغيير حالة المستخدم (تفعيل/تعطيل).
   */
  toggleUserStatus(userId: string, enable: boolean): Observable<any> {
    const params = new HttpParams().set('enable', enable.toString());
    return this.http.put(`${this.baseUrl}${AdminEndpoints.TOGGLE_STATUS(userId)}`, {}, { params });
  }
}
