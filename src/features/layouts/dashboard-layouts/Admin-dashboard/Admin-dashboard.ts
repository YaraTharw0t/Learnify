import { Component } from '@angular/core';
import { AdminSidebar } from './components/Admin-sidebar/Admin-sidebar';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AdminNavbar } from './components/Admin-navbar/Admin-navbar';

@Component({
  selector: 'app-admin-dashboard',
  imports: [AdminSidebar, AdminNavbar, RouterOutlet, CommonModule],
  templateUrl: './Admin-dashboard.html',
  styleUrl: './Admin-dashboard.scss',
})
export class AdminDashboard {
  isSidebarOpen = false;

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar() {
    this.isSidebarOpen = false;
  }
}
