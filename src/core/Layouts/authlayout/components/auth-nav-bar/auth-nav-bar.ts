import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterModule } from '@angular/router';






@Component({
  selector: 'app-auth-nav-bar',
  imports: [ RouterLink,RouterLinkActive],
  templateUrl: './auth-nav-bar.html',
  styleUrl: './auth-nav-bar.scss',
})
export class AuthNavBar {

}
