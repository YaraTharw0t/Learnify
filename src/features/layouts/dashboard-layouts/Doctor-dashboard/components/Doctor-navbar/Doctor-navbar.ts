import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-doctor-navbar',
  imports: [],
  templateUrl: './Doctor-navbar.html',
  styleUrl: './Doctor-navbar.scss',
})
export class DoctorNavbar {
  @Output() toggleSidebar = new EventEmitter<void>();

  onToggleSidebar() {
    this.toggleSidebar.emit();
  }
}
