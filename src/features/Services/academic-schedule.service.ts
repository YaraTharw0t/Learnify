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

  // بنعرض الجدول الدراسي
  getSchedule(): Observable<Schedule[]> {
    return this.http.get<any>(`${this.baseUrl}${AcademicEndpoints.SCHEDULE}`).pipe(
      map(res => {
        // لو الداتا جاية Array مباشرة بناخدها، لو جوه data بناخدها
        return Array.isArray(res) ? res : (res.data || []);
      })
    );
  }

  // بنعرض جدول الميدترم
  getMidtermSchedule(): Observable<Schedule[]> {
    return this.http.get<any>(`${this.baseUrl}${AcademicEndpoints.MIDTERM}`).pipe(
      map(res => {
        return Array.isArray(res) ? res : (res.data || []);
      })
    );
  }
}
