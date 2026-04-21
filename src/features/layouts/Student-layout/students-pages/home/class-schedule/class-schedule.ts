import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AcademicScheduleService } from '../../../../../Services/academic-schedule.service';
import { Schedule } from '../../../../../interfaces/Acadmic-Schedule';

@Component({
  selector: 'app-class-schedule',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './class-schedule.html',
  styleUrl: './class-schedule.scss',
})
export class ClassSchedule implements OnInit {

  private academicScheduleService = inject(AcademicScheduleService);

  // بنستعمل الـ Signals عشان ندير حالة الداتا
  scheduleData = signal<Schedule | null>(null);
  isLoading = signal(true);

  ngOnInit(): void {
    this.academicScheduleService.getSchedule().subscribe({
      next: (res) => {
        // الـ API بيرجع Array، فبناخد أول عنصر فيه
        if (res && res.length > 0) {
          this.scheduleData.set(res[0]);
        }
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error fetching schedule:', err);
        this.isLoading.set(false);
      }
    });
  }

}
