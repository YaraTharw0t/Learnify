import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { StudentNavbar } from './components/main-navbar/student-navbar';
import { LoadingService } from '../../../shared/services/loading.service';
import { CommonModule } from '@angular/common';
import { Footer } from "../../../shared/footer/footer";
import { LoaderComponent } from '../../../shared/loader/loader';
import { Chatbot } from '../../shared/components/chatbot/chatbot';

@Component({
  selector: 'app-student-layout',
  imports: [RouterOutlet, StudentNavbar, CommonModule, Footer, LoaderComponent, Chatbot],
  templateUrl: './Studentlayout.html',
  styleUrl: './Studentlayout.scss',
})
export class Studentlayout {
  public loadingService = inject(LoadingService);
}
