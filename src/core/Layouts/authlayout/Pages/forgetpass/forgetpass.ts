import { AuthResponse, AuthService, AnimationService } from 'auth';;
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, DestroyRef, ElementRef, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from "@angular/router";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { filter, finalize } from 'rxjs';
import { ErrMsg } from '../../../../../shared/err-msg/err-msg';
import { LoaderComponent } from '../../../../../shared/loader/loader';



@Component({
  selector: 'app-forgetpass',
  imports: [CommonModule, ReactiveFormsModule, ErrMsg, RouterLink, LoaderComponent],
  templateUrl: './forgetpass.html',
  styleUrls:
    [
      '../../../../styles/auth-form.scss',
      './forgetpass.scss',

    ]
})


export class Forgetpass implements OnInit, AfterViewInit {

  private el = inject(ElementRef);
  private router = inject(Router);
  private authservice = inject(AuthService);
  private platformId = inject(PLATFORM_ID);
  private animationService = inject(AnimationService);
  private destroyRef = inject(DestroyRef);
  showpass = signal(false);

  // مصفوفة لحفظ قيم مربعات الـ OTP الستة
  otpValues: string[] = ['', '', '', '', '', ''];

  errorMessage = signal('');
  successMessage = signal('');
  isLoading = signal(false);
  generatedOtpCode = signal<string | null>(null);

  // متغيرات التايمر
  retryTime: number = 0;
  countdownInterval: any;

  section1 = true;
  section2 = false;
  section3 = false;

  requiredIdOrEmail: string = 'Please enter your Student ID or Email';

  // حفظ الـ Token اللي بيرجع من الـ VerifyOTP عشان نستخدمه في خطوة تغيير الباسورد
  savedResetToken: string = '';

  // for animation in angular 
  ngOnInit() {






    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => {
      this.startAnimation();
    });

    // إيقاف التايمر لو اليوزر قفل الصفحة عشان ميعملش Load في الـ Background
    this.destroyRef.onDestroy(() => {
      this.clearTimer();
    });
  }

  // دالة لتنظيف التايمر
  clearTimer() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
  }

  ngAfterViewInit() {

    setTimeout(() => {
      this.startAnimation()

    }, 50)


  }

  // دالة واحدة ومبسطة للتعامل مع الـ OTP (كتابة أو مسح)
  handleOtpInput(event: KeyboardEvent, index: number) {
    const input = event.target as HTMLInputElement;
    let value = input.value;

    // التأكد من أن المربع يحتوي على حرف أو رقم واحد فقط (لوكتب بسرعة رقمين ورا بعض)
    if (value.length > 1) {
      value = value.slice(-1);
      input.value = value;
    }

    // 1. تحديث المصفوفة ونسخ القيمة للـ FormGroup
    this.otpValues[index] = value;
    this.Forgetpass.get('otp')?.setValue(this.otpValues.join(''));

    // 2. التحرك للأمام: لو المستخدم كتب رقم والحقل ليس الأخير (5 لأنهم 6 حقول من 0 إلى 5)
    if (value && index < 5) {
      const nextInput = input.nextElementSibling as HTMLInputElement;
      if (nextInput) {
        nextInput.focus();
        // تظليل النص الموجود مسبقاً ليسهل استبداله
        nextInput.select();
      }
    }

    // التعديل الجديد: التحقق من كتمال الكود (6 أرقام) ومناداة الـ API تلقائياً
    const fullOtp = this.otpValues.join('');
    if (fullOtp.length === 6) {
      this.VerifyOTP();
    }

    // 3. التحرك للخلف: لو المستخدم ضغط مسح (Backspace) والحقل مش الأول
    if (event.key === 'Backspace' && !value && index > 0) {
      const prevInput = input.previousElementSibling as HTMLInputElement;
      if (prevInput) {
        prevInput.focus();
      }
    }
  }

  // دالة للتعامل مع "لصق" الكود (Paste)
  handleOtpPaste(event: ClipboardEvent) {
    event.preventDefault(); // نمنع اللصق العادي

    // نجيب النص المنسوخ من الحافظة (Clipboard)
    const clipboardData = event.clipboardData;
    const pastedText = clipboardData?.getData('text') || '';

    // لو النص المنسوخ فاضي أو مسافة، نلغي العملية
    if (!pastedText) return;

    // بنحول النص لمصفوفة، ونكتفي بأول 6 حروف/أرقام بس
    const chars = pastedText.split('').slice(0, 6);

    // نوزع الحروف دي على مصفوفة الـ otpValues
    chars.forEach((char, i) => {
      this.otpValues[i] = char;
    });

    // نجمعها ونرميها في الـ FormGroup الأساسي عشان ترضى تنبعت للـ API
    this.Forgetpass.get('otp')?.setValue(this.otpValues.join(''));

    // بعد ما نوزعهم، محتاجين ننقل الـ focus لآخر حقل انكتب فيه
    // نجيب كل الـ inputs اللي جوه الحاوية باستخدام الـ DOM المباشر
    const otpContainer = (event.target as HTMLElement).closest('.otp-container');
    if (otpContainer) {
      const inputs = otpContainer.querySelectorAll('input.otp-input');
      const lastIndex = chars.length - 1; // آخر خانة اتملت من اللصق
      if (inputs[lastIndex]) {
        (inputs[lastIndex] as HTMLInputElement).focus();
      }
    }

    // التعديل الجديد: التحقق بعد اللصق (Paste) ومناداة الـ API تلقائياً
    const fullOtp = this.otpValues.join('');
    if (fullOtp.length === 6) {
      this.VerifyOTP();
    }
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


  exitAnimation(route: string, userValue: any) {
    const container = this.el.nativeElement.querySelector('.container');
    container?.classList.add('exit');
    container?.classList.remove('loaded');

    setTimeout(() => {
      this.router.navigate([route])
    }, 600)



  }


  goTOotp() {
    this.section1 = false;
    this.section2 = true;
    this.section3 = false;

    this.errorMessage.set('');
    // this.successMessage.set(''); // Keep success message so user can see the OTP in section 2

    setTimeout(() => {
      this.startAnimation();
    }, 50);
  }

  goTONewPassword() {
    this.section1 = false;
    this.section2 = false;
    this.section3 = true;

    this.errorMessage.set('');
    this.successMessage.set('');

    setTimeout(() => {
      this.startAnimation();
    }, 50);
  }


  //for formgroup
  Forgetpass: FormGroup = new FormGroup({
    emailOrId: new FormControl(null, [Validators.required]),
    otp: new FormControl(null, [Validators.required]),
    newPassword: new FormControl(null, [Validators.required])
  });

  Forgetpassword() {
    this.Forgetpass.get('emailOrId')?.markAsTouched();

    if (this.Forgetpass.get('emailOrId')?.invalid || this.isLoading()) {
      // حالة إذا كان الحقل فارغ أو غير صحيح
      this.errorMessage.set(this.requiredIdOrEmail);
      this.animationService.replayShake(this.el);
    } else {

      this.errorMessage.set('');
      this.successMessage.set('');
      this.isLoading.set(true);


      console.log('Requesting Reset for:', this.Forgetpass.value);

      // 3. تنادي دالة الـ ForgetPassword (تأكدي من اسمها في الـ Service عندك)
      this.authservice.ForgetPassword(this.Forgetpass.value).pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isLoading.set(false);
        })
      ).subscribe({
        next: (res: any) => {
          console.log('OTP Sent!', res);
          const actCode = res.data?.resetCode || res.resetCode || res.data?.activationCode || res.activationCode || res.data?.otp || res.otp;
          
          if (actCode) {
              this.generatedOtpCode.set(actCode);
              this.successMessage.set(`OTP generated successfully!`);
          } else {
              this.successMessage.set(res.message || 'OTP Sent Successfully');
          }
          
          this.Forgetpass.get('currentemailOrId')?.setValue(this.Forgetpass.get('emailOrId')?.value);

          // تأخير التنقل لشاشة الـ OTP عشان اليوزر يلحق يقرا الـ Success Message
          setTimeout(() => {
            this.goTOotp();
          }, 1000);

          const retrySeconds = res.data?.retryAfterSeconds || res.retryAfterSeconds || 30;
          this.startCountdown(retrySeconds);
        },
        error: (err) => {
          console.error('Forget Password Error:', err);
          // قراءة رسالة الخطأ من السيرفر فوراً
          this.errorMessage.set(err.error?.message || 'User not found or server error.');
        }
      });
    }
  }

  VerifyOTP() {
    this.Forgetpass.get('otp')?.markAsTouched();

    if (this.Forgetpass.get('otp')?.invalid || this.isLoading()) {
      // Don't show error message if it is just a loading lock, but return.
      if (this.Forgetpass.get('otp')?.invalid) {
        this.errorMessage.set('Please enter the OTP Code.');
        this.animationService.replayShake(this.el);
      }
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');
    this.isLoading.set(true);

    const payload = {
      emailOrId: this.Forgetpass.get('emailOrId')?.value,
      otp: this.Forgetpass.get('otp')?.value
    };

    this.authservice.VerifyOTP(payload).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => {
        this.isLoading.set(false);
      })
    ).subscribe({
      next: (res: any) => {
        this.successMessage.set(res.message || 'OTP verified successfully!');

        console.log('VerifyOTP successful response:', res);
        // هنا نمسك التوكن الطويل اللي رجع من السيرفر ونحفظه!
        if (res.resetToken) {
          this.savedResetToken = res.resetToken;
        } else if (res.token) {
          this.savedResetToken = res.token;
        } else if (res.data) {
          this.savedResetToken = typeof res.data === 'string' ? res.data : (res.data.resetToken || res.data.token);
        }

        setTimeout(() => {
          this.goTONewPassword();
        }, 500);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Invalid OTP.');
      }
    });
  }

  resendOTP() {
    if (this.isLoading()) return;
    this.errorMessage.set('');
    this.successMessage.set('');
    this.isLoading.set(true);

    const payload = {
      emailOrId: this.Forgetpass.get('emailOrId')?.value
    };

    this.authservice.ForgetPassword(payload).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => {
        this.isLoading.set(false);
      })
    ).subscribe({
        next: (res: any) => {
        const actCode = res.data?.resetCode || res.resetCode || res.data?.activationCode || res.activationCode || res.data?.otp || res.otp;
        
        if (actCode) {
            this.generatedOtpCode.set(actCode);
            this.successMessage.set(`OTP generated successfully!`);
        } else {
            this.successMessage.set(res.message || 'OTP code sent to your email!');
        }

        // تشغيل التايمر من الـ Response لو موجود (ولو مش موجود نشغله افتراضياً 30 ثانية)
        const retrySeconds = res.data?.retryAfterSeconds || res.retryAfterSeconds || 30;
        this.startCountdown(retrySeconds);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to resend OTP.');
      }
    });
  }

  //دالة تشغيل التايمر
  startCountdown(seconds: number) {
    this.clearTimer();
    this.retryTime = seconds;

    this.countdownInterval = setInterval(() => {
      this.retryTime--;

      if (this.retryTime <= 0) {
        this.clearTimer();
      }
    }, 1000);
  }

  submitNewPassword() {
    this.Forgetpass.get('newPassword')?.markAsTouched();

    if (this.Forgetpass.get('newPassword')?.invalid || this.isLoading()) {
      if (this.Forgetpass.get('newPassword')?.invalid) {
        this.errorMessage.set('Please enter a valid new password.');
        this.animationService.replayShake(this.el);
      }
      return;
    }

    this.errorMessage.set('');
    this.successMessage.set('');
    this.isLoading.set(true);

    const payload = {
      emailOrId: this.Forgetpass.get('emailOrId')?.value,
      email: this.Forgetpass.get('emailOrId')?.value,
      resetToken: this.savedResetToken, // نبعت التوكن الحقيقي هنا
      token: this.savedResetToken,
      newPassword: this.Forgetpass.get('newPassword')?.value
    };

    this.authservice.ResetPassword(payload).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => {
        this.isLoading.set(false);
      })
    ).subscribe({
      next: (res: any) => {
        this.successMessage.set(res.message || 'Password reset successfully!');

        setTimeout(() => {
          this.exitAnimation('/login', '');
        }, 500);
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Failed to reset password.');
      }
    });
  }


}