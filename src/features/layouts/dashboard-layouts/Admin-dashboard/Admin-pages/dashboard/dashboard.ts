import { Component } from '@angular/core';
import { WelcomeBanner } from "./welcome-banner/welcome-banner";
import { StatsCard } from "./stats-card/stats-card";
import { EnrollmentChart } from "./enrollment-chart/enrollment-chart";
import { RecentAddUsers } from "./recent-add-users/recent-add-users";

@Component({
  selector: 'app-dashboard',
  imports: [WelcomeBanner, StatsCard, EnrollmentChart, RecentAddUsers],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  // أصبح الداشبورد الآن نظيفاً تماماً (Layout Component فقط)
}
