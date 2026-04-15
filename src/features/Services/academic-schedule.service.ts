import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { AcademicEndpoints } from '../enums/academic-endpoints';
import { ACADEMIC_URL } from '../../Tokens/API-Token';
import { BaseResponse, Schedule } from '../interfaces/Acadmic-Schedule';

@Injectable({
  providedIn: 'root',
})
export class AcademicScheduleService {
  private http = inject(HttpClient);
  private baseUrl = inject(ACADEMIC_URL);

  // بنعرض الجدول (صورة وداتا بسيطة)
  getSchedule(): Observable<Schedule[]> {
    return this.http.get<BaseResponse<Schedule[]>>(`${this.baseUrl}${AcademicEndpoints.SCHEDULE}`).pipe(
      map(res => res.data || [])
    );
  }
}
