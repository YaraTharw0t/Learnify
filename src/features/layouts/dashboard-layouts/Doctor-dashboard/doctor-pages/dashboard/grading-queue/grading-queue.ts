import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DoctorDashboardService } from '../../../../../../Services/doctor-dashboard.service';

import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-grading-queue',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './grading-queue.html',
  styleUrl: './grading-queue.scss',
})
export class GradingQueue {
  @Input() pendingCount: number = 0;
  public service: DoctorDashboardService = inject(DoctorDashboardService);
  
  // Dummy data for the queue list (as shown in screenshot)
  gradingItems = [
    { name: 'Yara Tharwat', course: 'Neural Networks', type: 'Assignment 2' },
    { name: 'Noha Reda', course: 'Bioethics Essay', type: 'Assignment 1' },
    { name: 'Learnify Test1', course: 'Final Project Draft', type: 'Project' }
  ];
}
