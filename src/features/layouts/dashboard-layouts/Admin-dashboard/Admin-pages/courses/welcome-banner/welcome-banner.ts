import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-welcome-banner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './welcome-banner.html',
  styleUrl: './welcome-banner.scss',
})
export class WelcomeBanner {
  // Inputs from parent to display raw stats
  activeCourses = input<number>(48);
  enrolledStudents = input<number>(1240);
  
  // Output for the Create Course action
  createCourse = output<void>();

  onCreateClick() {
    this.createCourse.emit();
  }
}
