import {  AuthResponse,AuthService} from 'auth';;
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component,  ElementRef, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from "@angular/router";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { filter } from 'rxjs';
import {  Password_Pattern } from '../../constants/regex-constants';
import { ErrMsg } from '../../../shared/err-msg/err-msg';



@Component({
  selector: 'app-login',
  imports: [CommonModule,ReactiveFormsModule, RouterLink,ErrMsg],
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
  private authservice = inject(AuthService)
  private platformId = inject(PLATFORM_ID); // بنعرف المنصة اللي شغالين عليها
   showpass =false

 errorMessage: string = '';

  requiredIdOrEmail: string = 'Please enter your Student ID or Email';
  requiredPassword: string = 'Please enter your password';

 // for animation in angular 
  ngOnInit() {






    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd )
    ).subscribe(()=>{
      this.startAnimation()
    });
  }

  ngAfterViewInit() {

    setTimeout(()=>{
    this.startAnimation()

    },50)

    
  }

 startAnimation() {
    if (isPlatformBrowser(this.platformId)) {
      const container = this.el.nativeElement.querySelector('.container');
      container?.classList.remove('loaded', 'shape-loaded', 'exit');
      container?.classList.add('shape-loaded');
      
      setTimeout(() => {
        container?.classList.add('loaded');
      }, 500);
    }
  }


exitAnimation(route: string, userValue: any){
   const container = this.el.nativeElement.querySelector('.container');
     container?.classList.add('exit');
   container?.classList.remove('loaded');

  setTimeout(()=>{
      this.router.navigate([route])
    },600)



}


  goTORegister(){


    const userValue = this.LoginForm.get('identifier')?.value;
  
  // بننادي دالة الأنميشن بس وهي اللي هتعمل الـ Navigate في الآخر
  this.exitAnimation('/ActivateAccount', userValue);

 
  
  }


  //for formgroup
  LoginForm: FormGroup = new FormGroup({
    username : new FormControl(null,[Validators.required]),
  password : new FormControl(null,[Validators.required ,Validators.minLength(5), Validators.maxLength(15), Validators.pattern(Password_Pattern)] )
  })







 onLogin() { 
  this.LoginForm.markAllAsTouched();

  if (this.LoginForm.invalid) {
      // بنحدد الرسالة بناءً على الحقل الفاضي
      if (this.LoginForm.get('username')?.invalid) {
        this.errorMessage = this.requiredIdOrEmail;
      } else {
        this.errorMessage = this.requiredPassword;
      }
  } else {
      this.errorMessage = '';
      console.log('Sending to API:', this.LoginForm.value);

      this.authservice.Login(this.LoginForm.value).subscribe({
        next: (res: AuthResponse) => {
          console.log('Login Success!', res);
          localStorage.setItem('usertoken', res.accessToken);
        localStorage.setItem('usertoken', res.accessToken);
        this.router.navigate(['/home']);
        },
        error: (err) => {
          console.error('Login Error Object:', err);
          this.errorMessage = err.error?.message || 'Invalid email or password. Please try again.';
        }
      });
  }
}
}
