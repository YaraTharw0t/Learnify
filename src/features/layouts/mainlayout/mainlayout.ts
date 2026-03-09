import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MianNavbar } from './components/main-navbar/main-navbar';
import { LoadingService } from '../../../shared/services/loading.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-mainlayout',
  imports: [RouterOutlet, MianNavbar, CommonModule],
  templateUrl: './mainlayout.html',
  styleUrl: './mainlayout.scss',
})
export class Mainlayout {
  public loadingService = inject(LoadingService);
}
