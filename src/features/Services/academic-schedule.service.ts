import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { BASE_URL_MAIN } from '../base/baseurl';
import { FeatureEndpoint } from '../enums/endpoint';
import { BaseResponse, Schedule } from '../interfaces/Acadmic-Schedule';

@Injectable({
  providedIn: 'root',
})
export class AcademicScheduleService {
  private http = inject(HttpClient);
  private baseUrl = inject(BASE_URL_MAIN);

  // عرض الجدول (صورة وبيانات بسيطة)
  getSchedule(): Observable<Schedule[]> {
    return this.http.get<BaseResponse<Schedule[]>>(`${this.baseUrl}${FeatureEndpoint.SCHEDULE}`).pipe(
      map(res => res.data || [])
    );
  }
}
