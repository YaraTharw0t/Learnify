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

  // بنستعمل لودر الموقع كله
  loadingService = inject(LoadingService);

  ngOnInit(): void {
    // تم إزالة التأخير الصناعي (2000ms) عشان الصفحة تفتح فوراً
  }

}
