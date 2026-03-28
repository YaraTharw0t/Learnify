import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../../../../../shared/services/loading.service';
import { Hero } from "./hero/hero";
import { ClassSchedule } from "./class-schedule/class-schedule";
import { CoursesSection } from "./courses-section/courses-section";

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [Hero, ClassSchedule, CoursesSection, CommonModule],
  templateUrl: './home.html',
  styleUrls: ['./home.scss', '../../../../style/mainshare.scss'],
})
export class Home implements OnInit {

  // Inject the global loading service
  loadingService = inject(LoadingService);

  ngOnInit(): void {
    // Show the full-screen loader for 2 seconds when entering the home page
    this.loadingService.show('full-screen');
    setTimeout(() => {
      this.loadingService.hide();
    }, 2000);
  }

}
