import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = `${environment.apiUrl}/users/me`;

  constructor(private http: HttpClient) {}

  getProfile(): Observable<any> {
    return this.http.get<any>(this.apiUrl).pipe(
      map(res => res?.data || res)
    );
  }

  updateProfile(data: any): Observable<any> {
    return this.http.put<any>(this.apiUrl, data).pipe(
      map(res => res?.data || res)
    );
  }

  getPreferences(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/preferences`).pipe(
      map(res => res?.data || res)
    );
  }

  updatePreferences(data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/preferences`, data).pipe(
      map(res => res?.data || res)
    );
  }

  updateLocation(data: { latitude: number, longitude: number }): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/location`, data).pipe(
      map(res => res?.data || res)
    );
  }

  changePassword(data: any): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/auth/change-password`, data);
  }
}
