import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MianNavbar } from './components/main-navbar/main-navbar';
import { LoadingService } from '../../../shared/services/loading.service';
import { CommonModule } from '@angular/common';
import { Footer } from "../../../shared/footer/footer";

@Component({
  selector: 'app-mainlayout',
  imports: [RouterOutlet, MianNavbar, CommonModule, Footer],
  templateUrl: './mainlayout.html',
  styleUrl: './mainlayout.scss',
})
export class Mainlayout {
  public loadingService = inject(LoadingService);
}
