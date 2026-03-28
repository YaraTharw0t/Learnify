
import { BASE_URL } from './../baseurl';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AuthSuccess, AuthOTP, AuthBasic, AuthResponse, OTPResponse, BasicResponse } from '../interfaces/auth';
import { Adaptor } from '../interfaces/adaptor';

@Injectable({
  providedIn: 'root',
})
export class AuthAdaptor implements Adaptor {

  _httpclient = inject(HttpClient)
  BASE_URL = inject(BASE_URL, { optional: true })


  adapt(data: AuthSuccess): AuthResponse {
    return {
      message: data.message,
      accessToken: data.data.accessToken,
      refreshToken: data.data.refreshToken,
      roles: data.data.roles
    }
  }

  // Adaptor for responses that include a timer (e.g., Forget Password, Resend OTP)
  adaptOTP(data: AuthOTP): OTPResponse {
    return {
      message: data.data?.message || data.message,
      isSuccess: data.isSuccess,
      resendTime: data.data?.retryAfterSeconds || data.resendTime // Adjust based on actual API structure
    };
  }

  // Adaptor for basic success/error responses (e.g., Verify OTP, Reset Password)
  adaptBasic(data: any): BasicResponse {
    console.log("Raw adaptBasic response:", data);
    let extractedToken = data.data?.resetToken || data.resetToken || data.token || data.data?.token || (typeof data.data === 'string' ? data.data : undefined);

    return {
      message: data.message,
      isSuccess: data.isSuccess,
      resetToken: extractedToken
    };
  }


}
