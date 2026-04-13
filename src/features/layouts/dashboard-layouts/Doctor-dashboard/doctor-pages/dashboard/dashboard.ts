import { Component } from '@angular/core';
import { WelcomeBanner } from "./welcome-banner/welcome-banner";

@Component({
  selector: 'app-dashboard',
  imports: [WelcomeBanner],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {

}
