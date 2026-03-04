import { BASE_URL } from './../baseurl';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { authapi } from '../base/authapi';
import { map, Observable, of } from 'rxjs';
import { AuthEndpoint } from '../enums/authEndpoint';
import { ActivateAccountform, Auth, AuthResponse, loginform } from '../interfaces/auth';
import { AuthAdaptor } from '../adaptorservice/authadaptorservices';

@Injectable({
  providedIn: 'root',
})
export class AuthService implements authapi
 {

 private _httpclient = inject(HttpClient)
private  _baseUrl = inject(BASE_URL,{optional :true}) 
private adaptorservices = inject(AuthAdaptor)
 private _platformID = inject(PLATFORM_ID)


  Login(data:loginform): Observable<AuthResponse> {

   if(!isPlatformBrowser(this._platformID)){
return of({} as AuthResponse);
   }
      return this._httpclient.post<Auth>(`${this._baseUrl}${AuthEndpoint.LOGIN}`,data,{ headers: { 'Content-Type': 'application/json' } } ).pipe(map((res:Auth) => this.adaptorservices.adapt(res)))
  }
 

   ActivateAccount(data: ActivateAccountform): Observable<AuthResponse> {
   if(!isPlatformBrowser(this._platformID)){
return of({} as AuthResponse);
   }

    return this._httpclient.post<Auth>(`${this._baseUrl}${AuthEndpoint.ActivateAccount}`,data).pipe(map((res:Auth) => this.adaptorservices.adapt(res)))
    
  }

  
  
}

