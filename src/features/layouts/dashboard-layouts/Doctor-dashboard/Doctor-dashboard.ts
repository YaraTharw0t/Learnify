import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DoctorSidebar } from './components/Doctor-sidebar/Doctor-sidebar';
import { DoctorNavbar } from './components/Doctor-navbar/Doctor-navbar';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-doctor-dashboard',
  imports: [RouterOutlet, DoctorSidebar, DoctorNavbar, CommonModule],
  templateUrl: './Doctor-dashboard.html',
  styleUrl: './Doctor-dashboard.scss',
})
export class DoctorDashboard {
  isSidebarOpen = false;

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar() {
    this.isSidebarOpen = false;
  }
}
