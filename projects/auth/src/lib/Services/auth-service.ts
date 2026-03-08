import { BASE_URL } from './../baseurl';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { authapi } from '../base/authapi';
import { map, Observable, of } from 'rxjs';
import { AuthEndpoint } from '../enums/authEndpoint';
import { ActivateAccountform, AuthSuccess, AuthResponse, loginform, ForgetPasswordForm, VerifyOTPForm, ResetPasswordForm, OTPResponse, BasicResponse, AuthOTP, AuthBasic } from '../interfaces/auth';
import { AuthAdaptor } from '../adaptorservice/authadaptorservices';

@Injectable({
   providedIn: 'root',
})
export class AuthService implements authapi {

   private _httpclient = inject(HttpClient)
   private _baseUrl = inject(BASE_URL, { optional: true })
   private adaptorservices = inject(AuthAdaptor)
   private _platformID = inject(PLATFORM_ID)


   Login(data: loginform): Observable<AuthResponse> {

      if (!isPlatformBrowser(this._platformID)) {
         return of({} as AuthResponse);
      }
      return this._httpclient.post<AuthSuccess>(`${this._baseUrl}${AuthEndpoint.LOGIN}`, data, { headers: { 'Content-Type': 'application/json' } }).pipe(map((res: AuthSuccess) => this.adaptorservices.adapt(res)))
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

}

