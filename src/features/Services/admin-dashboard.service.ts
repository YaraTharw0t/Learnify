import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { BASE_URL } from '../../../projects/auth/src/lib/baseurl';
import { UsersResponse } from '../interfaces/admin-dashboard';
import { AuthEndpoint } from '../../../projects/auth/src/lib/enums/authEndpoint';

@Injectable({
  providedIn: 'root',
})
export class AdminDashboardService {
  private http = inject(HttpClient);
  private baseUrl = inject(BASE_URL);

  /**
   * Fetch all users from the API.
   * Expects response wrapped in BaseResponse.
   */
  getAllUsers(page: number, pageSize: number, search?: string): Observable<UsersResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<UsersResponse>(`${this.baseUrl}${AuthEndpoint.USERS}`, { params }).pipe(
      map(res => res)
    );
  }
}
