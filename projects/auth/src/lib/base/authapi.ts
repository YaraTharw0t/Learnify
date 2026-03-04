import { Observable } from "rxjs";
import { ActivateAccountform, AuthResponse, loginform } from "../interfaces/auth";

export abstract class authapi{
    abstract Login(data:loginform):Observable<AuthResponse>;
    abstract ActivateAccount(data:ActivateAccountform):Observable<AuthResponse>;
    // abstract ForgetPassword():Observable<any>;
    // abstract resetcode():Observable<any>;
    // abstract setpass():Observable<any>;
    // abstract logout():Observable<any>;
    
}