import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  private apiUrl =  'http://34.233.136.131:8080';

  constructor(private http: HttpClient) {}

  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/api/admins` , credentials);
  }

  changePassword(currentPassword: string, newPassword: string, createdBy: number): Observable<{ message: string }> {
    const body = { currentPassword, newPassword, createdBy };
    return this.http.post<{ message: string }>(`${this.apiUrl}/api/admins/changePassword`, body);
  }

  logout() {
    localStorage.removeItem('adminToken'); // Remove token from local storage
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('adminToken'); // Check if token exists
  }

}
