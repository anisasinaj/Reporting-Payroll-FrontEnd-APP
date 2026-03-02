import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class CompanyService {

  private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://localhost:3001';
  // private apiUrl = "https://hrapi.vegagroup.al";

  constructor(private httpClient: HttpClient) { }

  // =====================================================
  // 🔹 Krijon kompani të re
  // =====================================================
  addCompany(data: any): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/company/addCompany`;

    return this.httpClient.post(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // =====================================================
  // 🔹 Përditëson kompani
  // =====================================================
  updateCompany(id: number, data: any): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/company/updateCompany/${id}`;

    return this.httpClient.put(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // =====================================================
  // 🔹 Fshin kompani
  // =====================================================
  deleteCompany(id: number): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/company/deleteCompany/${id}`;

    return this.httpClient.delete(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // =====================================================
  // 🔹 Merr kompani sipas ID
  // =====================================================
  getCompanyById(id: number): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/company/getCompanyById/${id}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // =====================================================
  // 🔹 Merr të gjitha kompanitë
  // =====================================================
  getAllCompanies(): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/company/allCompanies`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // =====================================================
  // 🔹 HEADER BUILDER
  // =====================================================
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
    console.error('Company Service Error', error);
    return throwError(() => error || 'Server error');
  }
}
