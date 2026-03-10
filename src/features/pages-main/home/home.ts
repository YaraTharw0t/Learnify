import { Component, inject, OnInit } from '@angular/core';
import { LoadingService } from '../../../shared/services/loading.service';
import { Hero } from "./hero/hero";

@Component({
  selector: 'app-home',
  imports: [Hero],
  templateUrl: './home.html',
  styleUrls: ['./home.scss', '../../style/mainshare.scss'],
})
export class Home implements OnInit {

  // Inject the global loading service
  loadingService = inject(LoadingService);

  ngOnInit(): void {
    // Show the full-screen loader for 2 seconds when entering the home page
    this.loadingService.show('full-screen');
    setTimeout(() => {
      this.loadingService.hide();
    }, 2000);
  }

}
