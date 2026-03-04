
import { BASE_URL } from './../baseurl';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {  Auth, AuthResponse } from '../interfaces/auth';
import { Adaptor } from '../interfaces/adaptor';

@Injectable({
  providedIn: 'root',
})
export class AuthAdaptor implements Adaptor
 {

  _httpclient = inject(HttpClient)
  BASE_URL = inject(BASE_URL, {optional:true})


adapt(data: Auth): AuthResponse {
    return {
        message: data.message,
        accessToken :data.data.accessToken,
        refreshToken :data.data.refreshToken,

    }

    
}
  
  
}
