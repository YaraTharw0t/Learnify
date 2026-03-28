import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, DestroyRef, ElementRef, inject, Input, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { NavigationEnd, Router } from "@angular/router";
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from "@angular/forms";
import { filter, finalize } from 'rxjs/operators';
import { ErrMsg } from '../../../../../shared/err-msg/err-msg';
import { Password_Pattern } from '../../../../constants/regex-constants';
import { AuthService, AuthResponse, ActivateAccountform, AnimationService } from 'auth';
import { LoaderComponent } from '../../../../../shared/loader/loader';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ErrMsg, LoaderComponent],
  templateUrl: './register.html',
  styleUrls: [
    '../../../../styles/auth-form.scss',
    './register.scss'
  ]
})
export class Register implements OnInit, AfterViewInit {
  // --- الخدمات الأساسية اللي هنحتاجها ---
  private el = inject(ElementRef) // عشان نمسك عناصر الـ HTML بسهولة
  private router = inject(Router) // عشان نوجه الـ user لصفحات تانية
  private authservice = inject(AuthService) // عشان نكلم الـ API
  private destroyRef = inject(DestroyRef); // عشان نقفل الـ subscriptions لما المكون يتمسح وميحصلش memory leak
  private platformID = inject(PLATFORM_ID) // عشان نعرف إحنا شغالين في براوزر ولا سيرفر وقت الـ SSR
  private animationService = inject(AnimationService); // لإلغاء المراقبة والاشتراكات تلقائياً عند مغادرة الصفحة

  // --- رسايل الـ Validation ---
  requiredcode: string = 'Please Enter Code';
  requiredpass: string = 'Please Enter pass'

  // --- متغيرات الصفحة للحالة (State) ---
  errorMessage = signal(''); // هنشيل فيها أي إيرور ييجي من السيرفر
  successMessage = signal(''); // ودي لرسالة النجاح
  showpass = signal(false); // نظهر أو نخفي الباسورد
  isLoading = signal(false); // حالة التحميل، عشان نظهر اللودر ونمنع الـ user يدوس أكتر من مرة

  ngOnInit() {
    // أول ما الصفحة تفتح، بنراقب الراوتر عشان نشغل الـ animation أول ما نوصل للصفحة وبس
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd), // بنتأكد إن التنقل خلص
      takeUntilDestroyed(this.destroyRef) // أمان عشان الـ subscription ده مايفضلش شغال في الخلفية
    ).subscribe(() => {
      this.startAnimation()
    });
  }

  ngAfterViewInit() {
    // هنا الـ HTML بيكون حمل خلاص، فبنستنى لحظة صغيرة جداً ونشغل الأنيميشن
    setTimeout(() => {
      this.startAnimation()
    }, 50)
  }

  startAnimation() {
    // الدالة دي بتضيف classes معينة عشان تخلي المحتوى يظهر بشكل أنيميشن حلو وتدريجي
    if (isPlatformBrowser(this.platformID)) {
      const container = this.el.nativeElement.querySelector('.container');
      container?.classList.remove('loaded', 'shape-loaded', 'exit'); // بننضف أي كلاسات قديمة الأول
      container?.classList.add('shape-loaded'); // بنشغل أنيميشن الأشكال اللي في الخلفية

      // وبعد نص ثانية نظهر الفورم نفسها
      setTimeout(() => {
        container?.classList.add('loaded'); // ظهور الفورم والعناصر الأساسية
      }, 500);
    }
  }

  exitAnimation(route: string) {
    // التأثير بتاع الاختفاء قبل ما ننقل لصفحة تانية عشان تبقى الحركة ناعمة
    const container = this.el.nativeElement.querySelector('.container');
    container?.classList.add('exit'); // كلاس الخروج
    container?.classList.remove('loaded');

    // بنستنى الأنيميشن يخلص (حوالي 600 مللي ثانية) وبعدين ننقل
    setTimeout(() => {
      this.router.navigate([route])
    }, 600)
  }

  goToLogin() {
    // بنشغل أنيميشن الخروج ونوديه لصفحة اللوجين
    this.exitAnimation('/login')
  }

  // تعريف الفورم بتاع تفعيل الحساب (استخدمنا Reactive Forms عشان نتحكم فيها أحسن)
  // nonNullable: بتضمن إن القيمة الافتراضية مش null
  ActivateAccountForm = new FormGroup({
    code: new FormControl('', { validators: [Validators.required], nonNullable: true }), // الكود إجباري طبعاً
    password: new FormControl('', {
      validators: [
        Validators.required, // إجباري
        Validators.minLength(5), // أقل حاجة 5 حروف
        Validators.maxLength(15), // وميزيدش عن 15
        Validators.pattern(Password_Pattern) // لازم يطابق الـ Regex (عشان نضمن قوة الباسورد)
      ],
      nonNullable: true
    })
  });

  onRegister() {
    // دالة تفعيل الحساب وإرسال الكود والباسورد للسيرفر

    // 1. لو الفورم فيها مشكلة أو الـ user مش كاتب حاجة، بنعلم على كل الحقول عشان تظهر رسائل الخطأ الحمرا
    this.ActivateAccountForm.markAllAsTouched();

    // 2. حماية: لو الفورم مش مظبوطة أو هو داس أصلاً واللودر شغال، هنوقفه عشان مانبعتش ريكويستات عالفاضي
    if (this.ActivateAccountForm.invalid || this.isLoading()) {
      this.animationService.replayShake(this.el);
      return;
    }
    else {
      // 3. كل حاجة تمام، بنصفر الرسايل القديمة ونشغل اللودر
      this.errorMessage.set('');
      this.successMessage.set('');
      this.isLoading.set(true); // يلا بينا

      // 4. بنبعت البيانات للسيرفر عشان نفعل الحساب
      this.authservice.ActivateAccount(this.ActivateAccountForm.getRawValue() as ActivateAccountform).pipe(
        finalize(() => {
          setTimeout(() => {
            this.isLoading.set(false);
          }, 2000);
        })
      ).subscribe({
        next: (res: AuthResponse) => {
          // لو التفعيل نجح
          this.successMessage.set(res.message);
          console.log('تم تفعيل الحساب بنجاح:', res);

          // 5. بنستنى 3.5 ثواني عشان اللودر يخلص لفته والمستخدم يلحق يقرا رسالة النجاح قبل ما نحوله
          setTimeout(() => {
            this.router.navigate(['/login']); // على صفحة اللوجين بقى
          }, 3500);
        },
        error: (err) => {
          // لو حصل مشكلة (مثلاً الكود غلط أو منتهي الصلاحية)
          console.log('تفاصيل الخطأ:', err);

          // 6. بنحاول نجيب رسالة الخطأ من السيرفر، لو مفيش بنحط رسالة ديفولت
          this.errorMessage.set(err.error?.message || "Invalid or expired activation code");
          this.successMessage.set('');
        }
      });
    }
  }
}
