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

  // استخدام الـ Signals لإدارة الحالة
  scheduleData = signal<Schedule | null>(null);
  isLoading = signal(true);

  ngOnInit(): void {
    this.academicScheduleService.getSchedule().subscribe({
      next: (res) => {
        // الـ API بيرجع Array، فهناخد أول عنصر فيه
        if (res && res.length > 0) {
          this.scheduleData.set(res[0]);
          console.log(res)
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
