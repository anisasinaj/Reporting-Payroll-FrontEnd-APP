import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Observable, Observer, catchError } from 'rxjs';
import { environment } from '../environment';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private apiUrl = environment.apiUrl;
  // private apiUrl = 'http://localhost:3001';
  // private apiUrl = "https://hrapi.vegagroup.al";


  constructor(private httpClient: HttpClient) { }

  // ===========================================================
  // 🔹 ADD USER
  // ===========================================================
  addUser(data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/addUser`;
    return this.httpClient.post(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 UPDATE USER
  // ===========================================================
  updateUser(userId: any, data: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/updateUser/${userId}`;
    return this.httpClient.put(url, data, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 DELETE USER (soft delete)
  // ===========================================================
  deleteUser(userId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/deleteUser/${userId}`;
    return this.httpClient.delete(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // terminateUser(userId: any): Observable<any> {
  //   const token = localStorage.getItem('authToken');
  //   const url = `${this.apiUrl}/api/users/terminateUser/${userId}`;
  //   return this.httpClient.put(url, {
  //     observe: 'body',
  //     withCredentials: true,
  //     headers: this.buildHeaders(token)
  //   }).pipe(catchError(this.errorHandler));
  // }
  terminateUser(userId: number, terminatedBy: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/terminateUser/${userId}`;

    const body = {
      terminated_by: terminatedBy
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    return this.httpClient.put(url, body, { headers });
  }

  // ===========================================================
  // 🔹 GET USER BY ID
  // ===========================================================
  getUserById(userId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/getUserById/${userId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET USERS BY ROLE
  // ===========================================================
  // getUsersByRole(role: string): Observable<any> {
  //   const token = localStorage.getItem('authToken');
  //   const url = `${this.apiUrl}/api/users/getUserByRole/${role}`;
  //   return this.httpClient.get(url, {
  //     observe: 'body',
  //     withCredentials: true,
  //     headers: this.buildHeaders(token)
  //   }).pipe(catchError(this.errorHandler));
  // }
  getUsersByRole(roles: string[]): Observable<any> {
    const token = localStorage.getItem('authToken');

    // roles=manager,hrmanagement
    const params = roles.join(',');

    const url = `${this.apiUrl}/api/users/getUserByRole/${params}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }


  // ===========================================================
  // 🔹 GET USERS BY STATUS
  // ===========================================================
  getUsersByStatus(status: boolean): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/getUserByStatus/${status}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }

  // ===========================================================
  // 🔹 GET ALL USERS
  // ===========================================================
  getAllUsers(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/allUsers`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(catchError(this.errorHandler));
  }
  // ===========================================================
  // 🔹 GET  USERS BY MANAGER
  // ===========================================================

  getUsersByManager(managerId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/byManager/${managerId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getUsersByProject(projectId: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/getUserbyProject/${projectId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }


  // ===========================================================
  // 🔹 GET ALL USERS BY COMPANY ID
  // ===========================================================
  getAllUsersByCompanyId(companyId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/getAllUsersByCompanyId/${companyId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // ===========================================================
  // 🔹 GET ALL GENERAL MANAGERS BY COMPANY ID
  // ===========================================================
  getAllGeneralManagersByCompanyId(companyId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/getAllGeneralManagersByCompanyId/${companyId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getAllManagersByCompanyId(companyId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/getAllManagersByCompanyId/${companyId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }
  // ===========================================================
  // 🔹 GET ALL USERS BY COMPANY ID
  // ===========================================================
  getAllUsersByDepartmentId(departmentId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/getAllUsersByDepartmentId/${departmentId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // ===========================================================
  // 🔹 GET ALL GENERAL MANAGERS BY COMPANY ID
  // ===========================================================
  getAllGeneralManagersByDepartmentId(departmentId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/getAllGeneralManagersByDepartmentId/${departmentId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getCFOByDepartmentId(departmentId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/getCFOByDepartmentId/${departmentId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getCOOByDepartmentId(departmentId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/getCOOByDepartmentId/${departmentId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getAllUsersBySubsId(subsId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/getAllUsersBySubsId/${subsId}`;
    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getAllCountryManagersByCompanyId(companyId: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/getAllCountryManagersByCompanyId/${companyId}`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  getAllProjectStaff(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/allProjectStaff`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }
  getAllPermanentStaff(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/allPermanentStaff`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  // user.service.ts
  getAllDepartmentPermanentStaff(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/allDepartmentPermanentStaff`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
  }

  unTerminateUser(userId: number, terminatedBy: number): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/unterminateUser/${userId}`;

    const body = {
      terminated_by: terminatedBy
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    return this.httpClient.put(url, body, { headers });
  }

  getSeniorManagers(payload: any): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/getSeniorManagers`;

    let params = new HttpParams();

    Object.keys(payload).forEach(key => {
      if (payload[key] !== null && payload[key] !== undefined) {
        params = params.set(key, payload[key]);
      }
    });

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token),
      params
    }).pipe(
      catchError(this.errorHandler)
    );
  }





  // ===========================================================
  // 🔹 GET NON-EMPLOYEE USERS (exclude employee & administrator)
  // ===========================================================
  getNonEmployeeUsers(): Observable<any> {
    const token = localStorage.getItem('authToken');
    const url = `${this.apiUrl}/api/users/non-employee-users`;

    return this.httpClient.get(url, {
      observe: 'body',
      withCredentials: true,
      headers: this.buildHeaders(token)
    }).pipe(
      catchError(this.errorHandler)
    );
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
