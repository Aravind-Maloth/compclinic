import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  private apiUrl = 'http://comp-clinic-backend-qa.us-east-1.elasticbeanstalk.com:8080'; // Replace with your backend API

  constructor(private http: HttpClient) {}

  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post<any>(this.apiUrl, credentials);
  }

  changePassword(currentPassword: string, newPassword: string, createdBy: number): Observable<{ message: string }> {
    const body = { currentPassword, newPassword, createdBy };
    return this.http.post<{ message: string }>(`${this.apiUrl}/changePassword`, body);
  }

  logout() {
    localStorage.removeItem('adminToken'); // Remove token from local storage
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('adminToken'); // Check if token exists
  }

}
