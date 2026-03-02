import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class DepartmentService {

  private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://localhost:3001';
  // private apiUrl = "https://hrapi.vegagroup.al";

  constructor(private httpClient: HttpClient) { }

  // =====================================================
  // 🔹 Krijon departament të ri
  // =====================================================
  addDepartment(data: any): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/department/addDepartment`;

    return this.httpClient.post(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // =====================================================
  // 🔹 Përditëson departament
  // =====================================================
  updateDepartment(id: number, data: any): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/department/updateDepartment/${id}`;

    return this.httpClient.put(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // =====================================================
  // 🔹 Fshin departament
  // =====================================================
  deleteDepartment(id: number): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/department/deleteDepartment/${id}`;

    return this.httpClient.delete(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // =====================================================
  // 🔹 Merr departament sipas ID
  // =====================================================
  getDepartmentById(id: number): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/department/getDepartmentById/${id}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // =====================================================
  // 🔹 Merr të gjitha departamentet
  // =====================================================
  getAllDepartments(): Observable<any> {
    const token = localStorage.getItem('authToken') ?? '';
    const url = `${this.apiUrl}/api/department/allDepartments`;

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
    console.error('Department Service Error', error);
    return throwError(() => error || 'Server error');
  }
}
