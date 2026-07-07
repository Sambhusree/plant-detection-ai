import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  private currentUserSubject = new BehaviorSubject<any>(null);

  constructor(private http: HttpClient) {
    const user = localStorage.getItem('user');
    if (user) {
      this.currentUserSubject.next(JSON.parse(user));
    }
  }

  get currentUserValue() {
    return this.currentUserSubject.value;
  }

  get accessToken() {
    return localStorage.getItem('access_token');
  }

  get refreshToken() {
    return localStorage.getItem('refresh_token');
  }

  get adminToken() {
    return localStorage.getItem('admin_token');
  }

  login(credentials: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(res => {
        const data = res?.data || res;
        if (data.tokens) {
          localStorage.setItem('access_token', data.tokens.access_token);
          localStorage.setItem('refresh_token', data.tokens.refresh_token);
          localStorage.setItem('user', JSON.stringify(data.user));
          this.currentUserSubject.next(data.user);
        }
      })
    );
  }

  register(userData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/register`, userData);
  }

  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('admin_token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
  }

  adminLogin(credentials: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/admin/login`, credentials).pipe(
      tap(res => {
        const data = res?.data || res;
        if (data.token) {
          localStorage.setItem('admin_token', data.token);
        }
      })
    );
  }

  refreshAccessToken(): Observable<any> {
    const rfToken = this.refreshToken;
    return this.http.post<any>(`${this.apiUrl}/refresh`, { refresh_token: rfToken }).pipe(
      tap(res => {
        const data = res?.data || res;
        if (data.access_token) {
          localStorage.setItem('access_token', data.access_token);
        }
      })
    );
  }
}
