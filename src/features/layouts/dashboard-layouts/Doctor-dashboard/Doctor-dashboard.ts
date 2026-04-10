import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DoctorSidebar } from './components/Doctor-sidebar/Doctor-sidebar';
import { DoctorNavbar } from './components/Doctor-navbar/Doctor-navbar';

@Component({
  selector: 'app-doctor-dashboard',
  imports: [RouterOutlet, DoctorSidebar, DoctorNavbar],
  templateUrl: './Doctor-dashboard.html',
  styleUrl: './Doctor-dashboard.scss',
})
export class DoctorDashboard {

}
