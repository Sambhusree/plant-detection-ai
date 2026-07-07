import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ScanService {
  private apiUrl = `${environment.apiUrl}/scan`;

  constructor(private http: HttpClient) {}

  performScan(payload: { image_base64: string, user_plant_id?: string, latitude?: number, longitude?: number }): Observable<any> {
    return this.http.post<any>(this.apiUrl, payload).pipe(
      map(res => res?.data || res)
    );
  }

  getHistory(page: number = 1, pageSize: number = 20): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/history?page=${page}&page_size=${pageSize}`).pipe(
      map(res => res?.data || res)
    );
  }

  getDetail(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(res => res?.data || res)
    );
  }

  getStats(): Observable<any> {
    return this.http.get<any>(`${environment.apiUrl}/admin/dashboard`).pipe( // Fallback or user stats if available
      map(res => res?.data || res)
    );
  }
}
