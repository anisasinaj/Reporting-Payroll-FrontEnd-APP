import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, Observer, catchError, map, throwError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class LogsService {

  private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://localhost:3001';
  // private apiUrl = "https://hrapi.vegagroup.al";

  constructor(private httpClient: HttpClient) { }

  getAllAuditLogs(): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/auditLogs/getAllLogs`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  private buildHeaders(token: string | null): HttpHeaders {
    let headersConfig: any = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headersConfig['Authorization'] = `Bearer ${token}`;
    }
    return new HttpHeaders(headersConfig);
  }

  // =====================================================
  // 🔹 ERROR HANDLER
  // =====================================================
  private errorHandler(error: any) {
    console.error('Department Service Error', error);
    return throwError(() => error || 'Server error');
  }
}
