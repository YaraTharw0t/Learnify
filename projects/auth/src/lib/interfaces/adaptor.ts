import { AuthSuccess, AuthResponse, AuthOTP, OTPResponse, AuthBasic, BasicResponse } from "./auth";

export interface Adaptor {
    adapt(data: AuthSuccess): AuthResponse;
    adaptOTP(data: AuthOTP): OTPResponse;
    adaptBasic(data: AuthBasic): BasicResponse;

}