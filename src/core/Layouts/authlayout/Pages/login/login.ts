import { AnimationService, AuthResponse, AuthService, loginform } from 'auth';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, DestroyRef, ElementRef, inject, OnInit, PLATFORM_ID, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from "@angular/router";
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { filter, finalize } from 'rxjs';
import { Password_Pattern } from '../../../../constants/regex-constants';
import { ErrMsg } from '../../../../../shared/err-msg/err-msg';
import { LoaderComponent } from '../../../../../shared/loader/loader';

@Component({
  selector: 'app-login', // اسم المكون المستخدم في ملفات الـ HTML
  standalone: true, // المكون يعمل بشكل مستقل (Standalone)
  imports: [CommonModule, ReactiveFormsModule, RouterLink, ErrMsg, LoaderComponent], // المكتبات والمكونات المطلوبة
  templateUrl: './login.html', // ملف التصميم الخاص بالمكون
  styleUrls: [
    '../../../../styles/auth-form.scss', // التنسيقات العامة (مثل حركات التنقل واللوادر)
    './login.scss' // التنسيقات الخاصة بصفحة تسجيل الدخول
  ]
})
export class Login implements OnInit, AfterViewInit {
  // --- تعريف الأدوات والخدمات المحقونة ---
  private el = inject(ElementRef); // للوصول المباشر لعناصر الصفحة في المتصفح
  private router = inject(Router); // للتحكم في الانتقال بين الروابط (Routes)
  private authservice = inject(AuthService); // الخدمة الخاصة بعمليات المصادقة والاتصال بالسيرفر
  private platformId = inject(PLATFORM_ID); // للتأكد إذا كان الكود يعمل في المتصفح (مهم للأنيميشن)
  private destroyRef = inject(DestroyRef); // لإلغاء المراقبة والاشتراكات تلقائياً عند مغادرة الصفحة
  private animationService = inject(AnimationService); // لإلغاء المراقبة والاشتراكات تلقائياً عند مغادرة الصفحة

  // --- متغيرات التحكم في الحالة ---
  showpass = signal(false); // لإظهار أو إخفاء كلمة المرور
  isLoading = signal(false); // لتحديد ما إذا كان هناك عملية تحميل جارية حالياً

  errorMessage = signal(''); // لتخزين رسالة الخطأ في حال فشل تسجيل الدخول
  successMessage = signal(''); // لتخزين رسالة النجاح عند تسجيل الدخول السليم

  // رسائل التنبيه الافتراضية للحقول
  requiredIdOrEmail: string = 'Please enter your Student ID or Email';
  requiredPassword: string = 'Please enter your password';

  ngOnInit() {
    /**
     * 
     * تبدأ هذه الدالة عند تشغيل المكون.
     * نقوم بمراقبة أحداث التنقل (Navigation) لتشغيل أنيميشن الدخول في كل مرة يتم فيها فتح الصفحة.
     */

    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd), // نأخذ فقط حدث انتهاء التنقل
      takeUntilDestroyed(this.destroyRef) // نوقف المراقبة فور تدمير المكون لمنع استهلاك الذاكرة
    ).subscribe(() => {
      this.startAnimation(); // بدء أنيميشن الدخول
    });
  }

  ngAfterViewInit() {
    /**
     * تعمل هذه الدالة بعد تحميل عناصر الصفحة بالكامل.
     * نستخدم تأخيراً بسيطاً جداً (50 مللي ثانية) لضمان أن المتصفح جاهز لعرض الأنيميشن.
     */
    setTimeout(() => {
      this.startAnimation();
    }, 50);
  }

  startAnimation() {
    /**
     * دالة بدء أنيميشن الصفحة:
     * تقوم بإضافة كلاسات الـ CSS اللازمة لتحريك العناصر وظهورها بشكل تدريجي.
     * نتأكد أولاً أننا نعمل داخل المتصفح.
     */
    if (isPlatformBrowser(this.platformId)) {
      const container = this.el.nativeElement.querySelector('.container');
      container?.classList.remove('loaded', 'shape-loaded', 'exit'); // تصفير أي حالات سابقة
      container?.classList.add('shape-loaded'); // إضافة الأشكال الخلفية

      setTimeout(() => {
        container?.classList.add('loaded'); // إظهار المحتوى بتأثير التلاشي (Fade-in)
      }, 500);
    }
  }

  exitAnimation(route: string, userValue: any) {
    /**
     * دالة أنيميشن الخروج:
     * تقوم بإضافة كلاس 'exit' لإخفاء الصفحة بشكل انسيابي قبل الانتقال.
     * ننتظر 600 مللي ثانية (وقت الأنيميشن) قبل الانتقال الفعلي للرابط الجديد.
     */
    const container = this.el.nativeElement.querySelector('.container');
    container?.classList.add('exit');
    container?.classList.remove('loaded');

    setTimeout(() => {
      this.router.navigate([route]); // الانتقال الفعلي للرابط
    }, 600);
  }

  goTORegister() {
    // جلب القيمة المدخلة في خانة اسم المستخدم
    const userValue = this.LoginForm.get('username')?.value;
    // تشغيل أنيميشن الخروج قبل التوجه لصفحة تفعيل الحساب
    this.exitAnimation('/ActivateAccount', userValue);
  }

  /**
   * تعريف النموذج (LoginForm) باستخدام الرياكتيف فورمز:
   * nonNullable: تضمن أن القيمة الافتراضية تكون نصاً فارغاً وليست null.
   */
  LoginForm = new FormGroup({
    username: new FormControl('', { validators: [Validators.required], nonNullable: true }), // حقل مطلوب
    password: new FormControl('', {
      validators: [
        Validators.required, // حقل مطلوب
        Validators.minLength(5), // الحد الأدنى 5 أحرف
        Validators.maxLength(15), // الحد الأقصى 15 حرفاً
        Validators.pattern(Password_Pattern) // الالتزام بنمط كلمة المرور (حرف كبير في البداية)
      ],
      nonNullable: true
    }),
    rememberMe: new FormControl(false, { nonNullable: true }) // حقل اختياري لتذكر الدخول (Checkbox)
  });

  onLogin() {
    /**
     * دالة تسجيل الدخول عند الضغط على الزر:
     */

    // 1. تفعيل حالة "اللمس" لجميع الحقول لإظهار رسايل التحقق فوراً
    this.LoginForm.markAllAsTouched();

    /**
     * 2. الحماية والأمان:
     * - نمنع العملية إذا كانت البيانات غير صحيحة.
     * - نمنع العملية إذا كان هناك طلب قيد التحميل حالياً لتجنب تكرار الضغط (Double Click).
     */
    if (this.LoginForm.invalid || this.isLoading()) {
      this.animationService.replayShake(this.el);
      return;
    } else {
      // 3. تهيئة الرسائل قبل إرسال الطلب الجديد
      this.errorMessage.set('');
      this.successMessage.set('');
      console.log('إرسال البيانات للسيرفر:', this.LoginForm.value);

      // 4. تفعيل حالة التحميل (إظهار اللودر ثلاثي الأبعاد الجديد)
      this.isLoading.set(true);

      // 5. استدعاء خدمة تسجيل الدخول
      this.authservice.Login(this.LoginForm.getRawValue() as loginform).pipe(
        finalize(() => {
          setTimeout(() => {
            this.isLoading.set(false);
          }, 2000);
        })
      ).subscribe({
        next: (res: AuthResponse) => {
          /**
           * في حال نجاح تسجيل الدخول:
           */
          console.log('تم تسجيل الدخول بنجاح!', res);
          this.successMessage.set('Login successful! Redirecting...');

          // التحقق من اختيار المستخدم لـ "Remember Me"
          const isRememberMeChecked = this.LoginForm.get('rememberMe')?.value;

          // حفظ الـ Tokens بناءً على اختيار المستخدم
          if (isRememberMeChecked) {
            localStorage.setItem('usertoken', res.accessToken);
            localStorage.setItem('refreshToken', res.refreshToken); // حفظ الـ Refresh Token دائم
            localStorage.setItem('roles', res.roles[0]);
          } else {
            sessionStorage.setItem('usertoken', res.accessToken);
            sessionStorage.setItem('refreshToken', res.refreshToken); // حفظ الـ Refresh Token مؤقت
            sessionStorage.setItem('roles', res.roles[0]);
          }

          setTimeout(() => {
            const userRole = res.roles[0];
            if (userRole === 'SuperAdmin' || userRole === 'Admin') {
              this.router.navigate(['/Admin-dashboard']);
            } else if (userRole === 'Doctor') {
              this.router.navigate(['/Doctor-dashboard']);
            } else {
              this.router.navigate(['/home']); // الافتراضي للطلاب
            }
          }, 3500);
        },
        error: (err) => {
          /**
           * في حال فشل تسجيل الدخول:
           */
          console.error('خطأ من السيرفر:', err);

          /**
           * 7. استخراج رسالة الخطأ بشكل احترافي ومراعاة جميع احتمالات رد السيرفر
           */
          this.errorMessage.set(err?.error?.message || err?.message || 'Invalid email or password. Please try again.');
        }
      });
    }
  }
}
