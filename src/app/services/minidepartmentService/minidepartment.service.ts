import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class MiniDepartmentService {

  private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://localhost:3001';
  // private apiUrl = "https://hrapi.vegagroup.al";

  constructor(private httpClient: HttpClient) {}

  // =====================================================
  // 🔹 Krijon Mini-Department të ri
  // =====================================================
  addMiniDepartment(data: any): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/minidepartment/addMiniDepartment`;

    return this.httpClient.post(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // =====================================================
  // 🔹 Përditëson Mini-Department
  // =====================================================
  updateMiniDepartment(id: number, data: any): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/minidepartment/updateMiniDepartment/${id}`;

    return this.httpClient.put(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // =====================================================
  // 🔹 Fshin Mini-Department
  // =====================================================
  deleteMiniDepartment(id: number): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/minidepartment/deleteMiniDepartment/${id}`;

    return this.httpClient.delete(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // =====================================================
  // 🔹 Merr Mini-Department sipas ID
  // =====================================================
  getMiniDepartmentById(id: number): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/minidepartment/getMiniDepartmentById/${id}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // =====================================================
  // 🔹 Merr të gjitha Mini-Department-et
  // =====================================================
  getAllMiniDepartments(): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/minidepartment/allMiniDepartments`;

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
    console.error('Mini Department Service Error', error);
    return throwError(() => error || 'Server error');
  }
}
