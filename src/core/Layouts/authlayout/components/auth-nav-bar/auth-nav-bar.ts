// import { Component, inject, PLATFORM_ID } from '@angular/core';
// import { Router, RouterLink, RouterLinkActive, RouterModule } from '@angular/router';
// import { isPlatformBrowser } from '@angular/common';






// @Component({
//   selector: 'app-auth-nav-bar',
//   imports: [ RouterLink,RouterLinkActive],
//   templateUrl: './auth-nav-bar.html',
//   styleUrl: './auth-nav-bar.scss',
// })
// export class AuthNavBar {


//   private router = inject(Router);

//   private platformId = inject(PLATFORM_ID)


//   goToLogin(event:Event){
//     event.preventDefault()
//     if(isPlatformBrowser(this.platformId)){
// window.dispatchEvent(new CustomEvent('auth-navigate',{
//       detail : { route : '/login' }
//     }))
//     }
    
//   }
//   goToRegister(event:Event){
//     event.preventDefault()
// if(isPlatformBrowser(this.platformId)){
//  window.dispatchEvent(new CustomEvent('auth-navigate',{
//       detail:{route : '/ActivateAccount'}
//     }) )
// }
   
//   }

// }
