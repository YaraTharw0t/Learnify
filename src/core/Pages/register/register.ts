import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, inject, Input, OnInit, PLATFORM_ID } from '@angular/core';
import { NavigationEnd, Router } from "@angular/router";
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { filter } from 'rxjs/operators';
import { ErrMsg } from '../../../shared/err-msg/err-msg';
import { Password_Pattern } from '../../constants/regex-constants';
import { AuthService , AuthResponse } from 'auth';

@Component({
  selector: 'app-register',
  imports: [CommonModule,ReactiveFormsModule,ErrMsg],
  templateUrl: './register.html',
  styleUrls:
  [
'../../styles/auth-form.scss',
  './register.scss', 
  ]
  
  
  
 
})
export class Register  implements OnInit , AfterViewInit{




  private el = inject(ElementRef)
  private router = inject(Router)
    private authservice = inject(AuthService)
  


    private platformID =inject(PLATFORM_ID)

    @Input() requiredcode: string = 'Please Enter Code';
@Input() requiredpass: string = 'Please Enter pass';


errorMessage: string = ''; 
successMessage: string = '';
  showpass =false;
  



  
  ngOnInit() {

// if(isPlatformBrowser(this.platformID)){
//  window.addEventListener('auth-navigate',(event:any)=>{
//       const route = event.detail.route
//       if (route !== '/ActivateAccount'){
//       this.exitAnimation(route)

//     }
//     })
// }
    

 
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd )
    ).subscribe(()=>{
      this.startAnimation()
    });

  }

//  for Animation 
ngAfterViewInit() {

    setTimeout(()=>{
    this.startAnimation()

    },50)

    
  }
   startAnimation() {
    if (isPlatformBrowser(this.platformID)) {
      const container = this.el.nativeElement.querySelector('.container');
      container?.classList.remove('loaded', 'shape-loaded', 'exit');
      container?.classList.add('shape-loaded');
      
      setTimeout(() => {
        container?.classList.add('loaded');
      }, 500);
    }
  }

exitAnimation(route: string){
   const container = this.el.nativeElement.querySelector('.container');
     container?.classList.add('exit');
   container?.classList.remove('loaded');

  setTimeout(()=>{
      this.router.navigate([route])
    },600)

}



  goToLogin(){


   

      this.exitAnimation('/login')

  
}



//for formgroup


 ActivateAccountForm: FormGroup = new FormGroup({
  code : new FormControl(null,[Validators.required ]),
  password : new FormControl(null,[Validators.required ,Validators.minLength(5), Validators.maxLength(15), Validators.pattern(Password_Pattern)] )
    
  })





onRegister() {
  this.ActivateAccountForm.markAllAsTouched();

  if (this.ActivateAccountForm.invalid) {
    const codeControl = this.ActivateAccountForm.get('code');
    const passwordControl = this.ActivateAccountForm.get('password');

    if (codeControl?.invalid) {
      this.errorMessage = this.requiredcode;
    } else if (passwordControl?.invalid) {
      this.errorMessage = this.requiredpass;
    }
  } 
  else {
    this.errorMessage = '';
      this.successMessage =''


    this.authservice.ActivateAccount(this.ActivateAccountForm.value).subscribe({
      next: (res: AuthResponse) => {
        this.successMessage = res.message
        console.log('ActiveAccount Success Response:', res);

        
        this.router.navigate(['/login']);
      },
   error: (err) => {
  console.log('API Error Object:', err);
  
  // التغيير هنا: بنقرأ err.error.message مباشرة
  this.errorMessage = err.error?.message || "Invalid or expired activation code"; 
  
  this.successMessage = ''; 
}
    });

    
  }
}
}
