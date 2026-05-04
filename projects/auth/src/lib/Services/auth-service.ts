import { BASE_URL } from './../baseurl';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { authapi } from '../base/authapi';
import { Observable } from 'rxjs';
import { AuthEndpoint } from '../enums/authEndpoint';

@Injectable({
  providedIn: 'root',
})
export class AuthService  
//  implements authapi
 {

  _httpclient = inject(HttpClient)
  BASE_URL = inject(BASE_URL)


  Login(data:string): Observable<any> {
      return this._httpclient.post<any>(this.BASE_URL+AuthEndpoint.LOGIN,data)
  }

  
  
}
