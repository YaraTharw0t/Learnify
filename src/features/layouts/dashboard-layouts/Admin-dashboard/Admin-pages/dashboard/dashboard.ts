import { Component } from '@angular/core';
import { WelcomeBanner } from "./welcome-banner/welcome-banner";
import { StatsCard } from "./stats-card/stats-card";

@Component({
  selector: 'app-dashboard',
  imports: [WelcomeBanner, StatsCard],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  // أصبح الداشبورد الآن نظيفاً تماماً (Layout Component فقط)
}
