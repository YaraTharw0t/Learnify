import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MianNavbar } from './components/main-navbar/student-navbar';
import { LoadingService } from '../../../shared/services/loading.service';
import { CommonModule } from '@angular/common';
import { Footer } from "../../../shared/footer/footer";
import { LoaderComponent } from '../../../shared/loader/loader';

@Component({
  selector: 'app-mainlayout',
  imports: [RouterOutlet, MianNavbar, CommonModule, Footer, LoaderComponent],
  templateUrl: './Studentlayout.html',
  styleUrl: './Studentlayout.scss',
})
export class Studentlayout {
  public loadingService = inject(LoadingService);
}
