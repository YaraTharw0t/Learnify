import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DoctorDashboardService } from '../../../../../../Services/doctor-dashboard.service';
import { DoctorDashboardStats } from '../../../../../../interfaces/doctor-dashboard';

@Component({
  selector: 'app-stats-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stats-card.html',
  styleUrl: './stats-card.scss',
})
export class StatsCard {
  @Input() stats: DoctorDashboardStats | null = null;
  public service: DoctorDashboardService = inject(DoctorDashboardService);
}
