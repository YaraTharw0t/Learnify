import { Router, NavigationEnd , RouterOutlet } from '@angular/router';
import { AuthNavBar } from './components/auth-nav-bar/auth-nav-bar';
import { Component, inject } from '@angular/core';


@Component({
  selector: 'app-authlayout',
  imports: [AuthNavBar, RouterOutlet],
  templateUrl: './authlayout.html',
  styleUrl: './authlayout.scss',
})
export class Authlayout {
  _router = inject(Router)
// isRegister= false
//   constructor() {
//     this._router.events
//       .pipe(filter(event => event instanceof NavigationEnd))
//       .subscribe(() => {
//         this.isRegister = this._router.url.includes('register');
//         console.log('isRegister:', this.isRegister);
//       });
//   }


}
