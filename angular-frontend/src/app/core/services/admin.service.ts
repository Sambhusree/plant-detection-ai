import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  getDashboardStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/dashboard`).pipe(
      map(res => res?.data || res)
    );
  }

  getUsers(limit: number = 50, offset: number = 0): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/users?limit=${limit}&offset=${offset}`).pipe(
      map(res => res?.data || res)
    );
  }

  deleteUser(userId: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/users/${userId}`).pipe(
      map(res => res?.data || res)
    );
  }
}
