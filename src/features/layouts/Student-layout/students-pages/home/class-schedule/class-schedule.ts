import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AcademicScheduleService } from '../../../../../Services/academic-schedule.service';
import { Schedule } from '../../../../../interfaces/Acadmic-Schedule';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ACADEMIC_URL } from '../../../../../../Tokens/API-Token';

@Component({
  selector: 'app-class-schedule',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './class-schedule.html',
  styleUrl: './class-schedule.scss',
})
export class ClassSchedule implements OnInit {

  private academicScheduleService = inject(AcademicScheduleService);
  private academicUrl = inject(ACADEMIC_URL);

  // بنستعمل الـ Signals عشان ندير حالة الداتا
  schedules = signal<Schedule[]>([]);
  isLoading = signal(true);
  selectedImage = signal<string | null>(null);

  ngOnInit(): void {
    forkJoin({
      general: this.academicScheduleService.getSchedule().pipe(catchError(() => of([]))),
      midterm: this.academicScheduleService.getMidtermSchedule().pipe(catchError(() => of([])))
    }).subscribe({
      next: (res) => {
        const allSchedules: Schedule[] = [];
        if (res.general && res.general.length > 0) allSchedules.push(res.general[0]);
        if (res.midterm && res.midterm.length > 0) allSchedules.push(res.midterm[0]);
        
        this.schedules.set(allSchedules);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching schedules:', err);
        this.isLoading.set(false);
      }
    });
  }

  getScheduleImage(imageUrl: string): string {
    if (!imageUrl) return 'assets/images/schedule-placeholder.png';
    if (imageUrl.startsWith('http')) return imageUrl;
    return `${this.academicUrl}/api/v1/academic/${imageUrl.startsWith('/') ? imageUrl.slice(1) : imageUrl}`;
  }

  openFullscreen(imageUrl: string) {
    this.selectedImage.set(this.getScheduleImage(imageUrl));
  }

  closeFullscreen() {
    this.selectedImage.set(null);
  }

}
