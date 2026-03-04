import {  AuthResponse,AuthService} from 'auth';;
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component,  ElementRef, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from "@angular/router";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { filter } from 'rxjs';
import {  Password_Pattern } from '../../constants/regex-constants';
import { ErrMsg } from '../../../shared/err-msg/err-msg';



@Component({
  selector: 'app-forgetpass',
  imports: [CommonModule,ReactiveFormsModule, RouterLink,ErrMsg],
  templateUrl: './forgetpass.html',
  styleUrls: 
  [
    '../../styles/auth-form.scss',
  './forgetpass.scss',

  ]
})


export class Forgetpass implements OnInit , AfterViewInit {

  private el = inject(ElementRef)
  private router = inject(Router)
  private authservice = inject(AuthService)
  private platformId = inject(PLATFORM_ID); // بنعرف المنصة اللي شغالين عليها
   showpass =false

 errorMessage: string = '';

  requiredIdOrEmail: string = 'Please enter your Student ID or Email';
  requiredID: string = 'Please enter your ID';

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


  goTOotp(){


    const userValue = this.Forgetpass.get('username')?.value;
  
  // بننادي دالة الأنميشن بس وهي اللي هتعمل الـ Navigate في الآخر
  this.exitAnimation('/ActivateAccount', userValue);

 
  
  }


  //for formgroup
 Forgetpass: FormGroup = new FormGroup({
  username: new FormControl(null, [Validators.required]),
  // لو الـ API بيطلب ID منفصل، خليه، لو مش بيطلبه شيليه من هنا ومن الـ HTML
  id: new FormControl(null, [Validators.required]) 
});

// Forgetpassword() { 
//   this.Forgetpass.markAllAsTouched();

//   if (this.Forgetpass.invalid) {
//       // تصحيح فحص الحقول بناءً على الأسماء الجديدة
//       if (this.Forgetpass.get('username')?.invalid) {
//         this.errorMessage = this.requiredIdOrEmail;
//       } else {
//         this.errorMessage = this.requiredID;
//       }
//   } else {
      
//       console.log('Requesting Reset for:', this.Forgetpass.value);

//       // 3. تنادي دالة الـ ForgetPassword (تأكدي من اسمها في الـ Service عندك)
//       this.authservice.Forgetpassword(this.Forgetpass.value).subscribe({
//         next: (res: any) => {
//           console.log('OTP Sent!', res);
//           this.successMessage = res.message || 'OTP code sent to your email!';
//           // بعد النجاح، وديه لصفحة الـ OTP بالأنيميشن
//           setTimeout(() => {
//             this.goTOotp();
//           }, 2000);
//         },
//         error: (err) => {
//           console.error('Forget Password Error:', err);
//           // قراءة رسالة الخطأ من السيرفر فوراً
//           this.errorMessage = err.error?.message || 'User not found or server error.';
//         }
//       });
//     }
// }


}