import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, Observer, catchError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class ProjectReportService {

  private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://localhost:3001';
  // private apiUrl = "https://hrapi.vegagroup.al";
  constructor(private httpClient: HttpClient) { }

  // ===========================================================
  // 🔹 COMMON HEADER BUILDER
  // ===========================================================
  private buildHeaders(token: string | null): HttpHeaders {
    let headers = new HttpHeaders().set('Content-Type', 'application/json');
    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  }

  // ===========================================================
  // 🔹 GENERATE MONTHLY REPORT
  // ===========================================================
  // GENERATE MONTHLY REPORT FOR USER
  generateMonthlyReportForProject(project_id: number, month: number, year: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/projectReport/generateMonthlyReport`;
    const body = { project_id, month, year };

    return this.httpClient.post(url, body, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }


  // ===========================================================
  // 🔹 GET MONTHLY REPORT BY ID
  // ===========================================================
  getMonthlyProjectReport(reportId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/projectReport/getMonthlyProjectReport/${reportId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // GET: All monthly reports (admin/hr)
  getAllMonthlyProjectReports(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/projectReport/getAllMonthlyProjectReports`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }



  // GET: Monthly reports by manager
  getMonthlyProjectReportsByManager(managerId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/projectReport/getMonthlyProjectReportByManager/${managerId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // GET: Monthly reports by project
  getMonthlyProjectReportsByProject(projectId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/projectReport/getMonthlyProjectReportsByProjectId/${projectId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  getMonthlyProjectReportsByCompany(companyId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/projectReport/getMonthlyProjectReportByCompany/${companyId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }


  deleteMonthlyProjectReport(monthlyReportProjectId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/projectReport/deleteMonthlyProjectReport/${monthlyReportProjectId}`;
    return this.httpClient.put(url, {}, { // backend përdor PUT për close
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 ERROR HANDLER
  // ===========================================================
  private errorHandler(httpErrorResponse: HttpErrorResponse) {
    return new Observable((observer: Observer<any>) => {
      observer.error(httpErrorResponse);
    });
  }
}