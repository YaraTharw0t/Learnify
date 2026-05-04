import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DoctorDashboardService } from '../../../../../../Services/doctor-dashboard.service';
import { DoctorCourse } from '../../../../../../interfaces/doctor-dashboard';

@Component({
  selector: 'app-active-curriculum',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './active-curriculum.html',
  styleUrl: './active-curriculum.scss',
})
export class ActiveCurriculum {
  @Input() courses: DoctorCourse[] = [];
  public service: DoctorDashboardService = inject(DoctorDashboardService);
  private router = inject(Router);

  viewStats(courseId: string) {
    this.router.navigate(['/Doctor-dashboard/my-courses', courseId]);
  }
}
