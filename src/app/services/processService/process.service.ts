import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, Observer, catchError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class ProcessService {

  private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://localhost:3001';
  // private apiUrl = 'https://hrapi.vegagroup.al';

  constructor(private httpClient: HttpClient) { }

  // ===========================================================
  // 🔹 ADD PROCESS
  // ===========================================================
  addProcess(data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/process/addProcess`;
    return this.httpClient.post(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 UPDATE PROCESS
  // ===========================================================
  updateProcess(processId: any, data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/process/updateProcess/${processId}`;
    return this.httpClient.put(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 DELETE PROCESS
  // ===========================================================
  deleteProcess(processId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/process/deleteProcess/${processId}`;
    return this.httpClient.delete(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET PROCESS BY ID
  // ===========================================================
  getProcessById(processId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/process/getProcess/${processId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET ALL PROCESSES
  // ===========================================================
  getAllProcesses(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/process/getAllProcesses`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET PROCESSES BY CATEGORY ID
  // ===========================================================
  getProcessesByCategoryId(categoryId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/process/getProcessesByCategoryId/${categoryId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }
  // ===========================================================
  // 🔹 GET PROCESSES BY PROJECT ID
  // ===========================================================
  getProcessesByProjectId(projectId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/process/getProcessesByProjectId/${projectId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET CONTROLLED PROCESSES
  // ===========================================================
  getMyControlledProcesses(controllerId?: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    let url = `${this.apiUrl}/api/process/getProcessesByControllerId`;

    if (controllerId) {
      url += `/${controllerId}`; // path param
    }

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET RESPONSIBLE PROCESSES
  // ===========================================================
  getMyResponsibleProcesses(responsibleId?: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    let url = `${this.apiUrl}/api/process/getProcessesByResponsibleId`;

    if (responsibleId) {
      url += `/${responsibleId}`; // path param
    }

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }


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
  // 🔹 ERROR HANDLER
  // ===========================================================
  private errorHandler(httpErrorResponse: HttpErrorResponse) {
    return new Observable((observer: Observer<any>) => {
      observer.error(httpErrorResponse);
    });
  }
}
