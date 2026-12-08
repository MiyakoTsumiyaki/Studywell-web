import { Injectable } from '@angular/core';
import { tap } from 'rxjs';
import { Api } from './api';

@Injectable({
  providedIn: 'root',
})
export class Auth {

  constructor(private api: Api) {}

  login(data: { email: string; password: string }) {
    return this.api
      .post<{ token: string }>('auth/login', data)
      .pipe(tap(res => this.saveSession(res.token, data.email)));
  }

  register(data: { fullName: string; email: string; password: string }) {
    return this.api
      .post<{ token: string }>('auth/register', data)
      .pipe(tap(res => this.saveSession(res.token, data.email)));
  }

  private saveSession(token: string, email: string): void {
    localStorage.setItem('token', token);
    localStorage.setItem('studywell-login', 'true');
    localStorage.setItem('studywell-user-email', email);
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('studywell-login');
    localStorage.removeItem('studywell-user-email');
  }

  getToken() {
    return localStorage.getItem('token');
  }

  isLoggedIn() {
    return !!this.getToken();
  }

}