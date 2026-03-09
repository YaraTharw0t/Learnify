import { BASE_URL } from './../baseurl';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { authapi } from '../base/authapi';
import { map, Observable, of } from 'rxjs';
import { AuthEndpoint } from '../enums/authEndpoint';
import { ActivateAccountform, AuthSuccess, AuthResponse, loginform, ForgetPasswordForm, VerifyOTPForm, ResetPasswordForm, OTPResponse, BasicResponse, AuthOTP, AuthBasic, RefreshTokenForm, LogoutForm } from '../interfaces/auth';
import { AuthAdaptor } from '../adaptorservice/authadaptorservices';
import { BehaviorSubject } from 'rxjs';

@Injectable({
   providedIn: 'root',
})
export class AuthService implements authapi {

   private _httpclient = inject(HttpClient)
   private _baseUrl = inject(BASE_URL, { optional: true })
   private adaptorservices = inject(AuthAdaptor)
   private _platformID = inject(PLATFORM_ID)

   // Observable لـ مراقبة حالة تسجيل الدخول في كل السيستم
   private _isLoggedIn = new BehaviorSubject<boolean>(this.hasToken());
   isLoggedIn$ = this._isLoggedIn.asObservable();

   private hasToken(): boolean {
      if (!isPlatformBrowser(this._platformID)) return false;
      return !!(localStorage.getItem('usertoken') || sessionStorage.getItem('usertoken'));
   }


   Login(data: loginform): Observable<AuthResponse> {

      if (!isPlatformBrowser(this._platformID)) {
         return of({} as AuthResponse);
      }
      return this._httpclient.post<AuthSuccess>(`${this._baseUrl}${AuthEndpoint.LOGIN}`, data, { headers: { 'Content-Type': 'application/json' } })
         .pipe(
            map((res: AuthSuccess) => {
               const adapted = this.adaptorservices.adapt(res);
               if (adapted.accessToken) {
                  this._isLoggedIn.next(true);
               }
               return adapted;
            })
         );
   }


   ActivateAccount(data: ActivateAccountform): Observable<AuthResponse> {
      if (!isPlatformBrowser(this._platformID)) {
         return of({} as AuthResponse);
      }

      return this._httpclient.post<AuthSuccess>(`${this._baseUrl}${AuthEndpoint.ActivateAccount}`, data).pipe(map((res: AuthSuccess) => this.adaptorservices.adapt(res)))

   }


   // forget password

   ForgetPassword(data: ForgetPasswordForm): Observable<OTPResponse> {
      if (!isPlatformBrowser(this._platformID)) {
         return of({} as OTPResponse);
      }
      return this._httpclient.post<AuthOTP>(`${this._baseUrl}${AuthEndpoint.FORGOTPASSWORD}`, data)
         .pipe(map((res: AuthOTP) => this.adaptorservices.adaptOTP(res)));
   }

   // resend

   ResendOTP(data: ForgetPasswordForm): Observable<OTPResponse> {
      if (!isPlatformBrowser(this._platformID)) {
         return of({} as OTPResponse);
      }
      return this._httpclient.post<AuthOTP>(`${this._baseUrl}${AuthEndpoint.RESENDOTP}`, data)
         .pipe(map((res: AuthOTP) => this.adaptorservices.adaptOTP(res)));
   }

   VerifyOTP(data: VerifyOTPForm): Observable<BasicResponse> {
      if (!isPlatformBrowser(this._platformID)) {
         return of({} as BasicResponse);
      }
      return this._httpclient.post<AuthBasic>(`${this._baseUrl}${AuthEndpoint.VERIFYOTP}`, data)
         .pipe(map((res: AuthBasic) => this.adaptorservices.adaptBasic(res)));
   }

   ResetPassword(data: ResetPasswordForm): Observable<BasicResponse> {
      if (!isPlatformBrowser(this._platformID)) {
         return of({} as BasicResponse);
      }
      return this._httpclient.post<AuthBasic>(`${this._baseUrl}${AuthEndpoint.RESETPASSWORD}`, data)
         .pipe(map((res: AuthBasic) => this.adaptorservices.adaptBasic(res)));
   }

   RefreshToken(data: RefreshTokenForm): Observable<AuthResponse> {
      if (!isPlatformBrowser(this._platformID)) {
         return of({} as AuthResponse);
      }
      return this._httpclient.post<AuthSuccess>(`${this._baseUrl}${AuthEndpoint.REFRESHTOKEN}`, data)
         .pipe(
            map((res: AuthSuccess) => {
               const adapted = this.adaptorservices.adapt(res);
               if (adapted.accessToken) {
                  // تحديث التوكنات في المكان الصحيح (Local أو Session)
                  this.saveTokens(adapted.accessToken, adapted.refreshToken);
               }
               return adapted;
            })
         );
   }

   private saveTokens(access: string, refresh: string) {
      if (localStorage.getItem('usertoken') || localStorage.getItem('refreshToken')) {
         localStorage.setItem('usertoken', access);
         localStorage.setItem('refreshToken', refresh);
      } else {
         sessionStorage.setItem('usertoken', access);
         sessionStorage.setItem('refreshToken', refresh);
      }
   }

   Logout(data: LogoutForm): Observable<BasicResponse> {
      if (!isPlatformBrowser(this._platformID)) {
         return of({} as BasicResponse);
      }
      return this._httpclient.post<AuthBasic>(`${this._baseUrl}${AuthEndpoint.LOGOUT}`, data)
         .pipe(
            map((res: AuthBasic) => {
               const adapted = this.adaptorservices.adaptBasic(res);
               // مسح التوكنات وتحديث الحالة
               localStorage.removeItem('usertoken');
               localStorage.removeItem('refreshToken');
               sessionStorage.removeItem('usertoken');
               sessionStorage.removeItem('refreshToken');
               this._isLoggedIn.next(false);
               return adapted;
            })
         );
   }

   // دالة مساعدة لتحديث الحالة يدوياً لو احتاجنا
   updateLoginStatus(status: boolean) {
      this._isLoggedIn.next(status);
   }
}

