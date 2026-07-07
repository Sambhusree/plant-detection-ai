import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PlantService {
  private apiUrl = `${environment.apiUrl}/plants`;

  constructor(private http: HttpClient) {}

  getAll(limit: number = 20, offset: number = 0, query: string = ''): Observable<any> {
    const url = query ? `${this.apiUrl}/search?q=${query}` : `${this.apiUrl}?limit=${limit}&offset=${offset}`;
    return this.http.get<any>(url).pipe(
      map(res => res?.data || res)
    );
  }

  getById(id: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(res => res?.data || res)
    );
  }
}
