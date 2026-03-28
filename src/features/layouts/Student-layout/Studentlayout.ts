import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { StudentNavbar } from './components/main-navbar/student-navbar';
import { LoadingService } from '../../../shared/services/loading.service';
import { CommonModule } from '@angular/common';
import { Footer } from "../../../shared/footer/footer";
import { LoaderComponent } from '../../../shared/loader/loader';

@Component({
  selector: 'app-student-layout',
  imports: [RouterOutlet, StudentNavbar, CommonModule, Footer, LoaderComponent],
  templateUrl: './student-layout.html',
  styleUrl: './student-layout.scss',
})
export class Studentlayout {
  public loadingService = inject(LoadingService);
}
