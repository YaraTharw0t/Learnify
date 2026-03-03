import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, effect, ElementRef, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { filter } from 'rxjs';



@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: 
  [
    '../../styles/auth-form.scss',
  './login.scss',

  ]
})


export class Login implements OnInit , AfterViewInit {

  private el = inject(ElementRef)
  private router = inject(Router)
  // private animationServices = inject(AnimationServices)

    private platformId = inject(PLATFORM_ID)
  
   private navigateHandler = (event: any) => {
  const route = event.detail.route
  console.log('route', route)
  if (route !== '/login') {
    this.exitAnimation(route)
  }
}

  ngOnInit() {


//     if( isPlatformBrowser(this.platformId)){
//  window.addEventListener('auth-navigate',(event:any)=>{
//       const route = event.detail.route
//         console.log('route', route)
//       if (route !== '/login'){
//       this.exitAnimation(route)

//     }
//     })
//     }

   
 if(isPlatformBrowser(this.platformId)){
    window.addEventListener('auth-navigate', this.navigateHandler)
  }





    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd )
    ).subscribe(()=>{
      this.startAnimation()
    });
  }



ngOnDestroy() {

  if(isPlatformBrowser(this.platformId)){
  window.removeEventListener('auth-navigate', this.navigateHandler)

  }
}

  ngAfterViewInit() {

    setTimeout(()=>{
    this.startAnimation()

    },50)

    
  }

  startAnimation(){
    const container = this.el.nativeElement.querySelector('.container')
   container?.classList.remove('loaded');
   container?.classList.remove('shape-loaded');
   container?.classList.remove('exit');
    container?.classList.add('shape-loaded')
    
   
    setTimeout(()=>{

    container?.classList.add('loaded')
    }, 500)
  }


exitAnimation(route: string){
   const container = this.el.nativeElement.querySelector('.container');
     container?.classList.add('exit');
   container?.classList.remove('loaded');

  setTimeout(()=>{
      this.router.navigate([route])
    },600)



}


  goTORegister(){
    this.exitAnimation('/ActivateAccount')

 
  
  }

  showpass =false

  university_id : string = '';
  Password: string = '';

 

 onLogin(){

 }
}
