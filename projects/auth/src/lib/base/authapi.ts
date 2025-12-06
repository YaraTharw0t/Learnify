import { Observable } from "rxjs";

export abstract class authapi{
    abstract Login():Observable<any>;
    abstract signup():Observable<any>;
    abstract ForgetPassword():Observable<any>;
    abstract resetcode():Observable<any>;
    abstract setpass():Observable<any>;
    abstract logout():Observable<any>;
    
}