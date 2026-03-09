import { Observable } from "rxjs";
import { ActivateAccountform, AuthResponse, loginform, ForgetPasswordForm, VerifyOTPForm, ResetPasswordForm, OTPResponse, BasicResponse, RefreshTokenForm, LogoutForm } from "../interfaces/auth";

export abstract class authapi {
    abstract Login(data: loginform): Observable<AuthResponse>;
    abstract ActivateAccount(data: ActivateAccountform): Observable<AuthResponse>;
    abstract ForgetPassword(data: ForgetPasswordForm): Observable<OTPResponse>;
    abstract ResendOTP(data: ForgetPasswordForm): Observable<OTPResponse>;
    abstract VerifyOTP(data: VerifyOTPForm): Observable<BasicResponse>;
    abstract ResetPassword(data: ResetPasswordForm): Observable<BasicResponse>;
    abstract RefreshToken(data: RefreshTokenForm): Observable<AuthResponse>;
    abstract Logout(data: LogoutForm): Observable<BasicResponse>;
}