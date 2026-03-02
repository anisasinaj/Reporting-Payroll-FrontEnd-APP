import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, Observer, catchError, map, throwError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private apiUrl = environment.apiUrl;
  constructor(private httpClient: HttpClient) { }

  // 🔹 Add Notification
  addNotification(notification: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/notification/addNotification`;
    return this.httpClient.post(url, notification, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // 🔹 Mark Notification as Opened
  markAsOpened(id: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/notification/markAsOpened/${id}`;
    return this.httpClient.put(url, {}, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // 🔹 Delete Notification
  deleteNotification(id: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/notification/deleteNotification/${id}`;
    return this.httpClient.delete(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // 🔹 Get All Notifications
  getAllNotifications(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/notification/getAllNotifications`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // 🔹 Get Notifications by User
  getNotificationsByUser(userId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/notification/getNotificationsByUser/${userId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // 🔹 Get Notifications by Company
  getNotificationsByCompany(companyId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/notification/getNotificationsByCompany/${companyId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // 🔹 Get Notifications by Subs
  getNotificationsBySubs(subsId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/notification/getNotificationsBySubs/${subsId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // 🔹 Get Notifications by Department
  getNotificationsByDepartment(departmentId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/notification/getNotificationsByDepartment/${departmentId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // 🔹 Get Notifications by Project
  getNotificationsByProject(projectId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/notification/getNotificationsByProject/${projectId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }
  // Mark as opened bulk
  markNotificationsAsOpened(notificationIds: number[]): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/notification/bulkMarkAsOpened`;
    return this.httpClient.put(url, { notificationIds }, {
      headers: this.buildHeaders(token),
      withCredentials: true,
      observe: 'body'
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  sendBulkNotification(payload: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/notification/bulk`;

    return this.httpClient.post(url, payload, {
      headers: this.buildHeaders(token),
      withCredentials: true,
      observe: 'body'
    }).pipe(
      catchError((err) => {
        console.error('Error in sendBulkNotification:', err);
        throw err;
      })
    );
  }
  // =========================
  // Helpers
  // =========================
  private buildHeaders(token: string | null) {
    return {
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json'
    };
  }

  private errorHandler(error: any) {
    console.error('NotificationService error:', error);
    return throwError(() => error);
  }

}
