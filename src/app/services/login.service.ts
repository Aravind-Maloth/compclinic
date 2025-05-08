import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SessionService } from './session.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  private apiUrl =  'http://34.233.136.131:8080';

  constructor(
    private http: HttpClient,
    private sessionService: SessionService,
    private router: Router
  ) {}

  // Basic login method
  login(credentials: { email: string; password: string }, withCookie: boolean = true): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/api/admins/login`,
      credentials,
      { withCredentials: withCookie }
    );
  }

  // Optional: login + setup
  loginAndInitialize(credentials: { email: string; password: string }): void {
    this.login(credentials, true).subscribe({
      next: (res) => {
        const token = res.token;
        if (token) {
          this.storeTokens(token);
          this.sessionService.startWatching();
          this.router.navigate(['/dashboard']);
        } else {
          console.error('❌ Login succeeded but no token returned.');
        }
      },
      error: (err) => {
        console.error('❌ Login failed:', err);
      }
    });
  }

  // Refresh access token using cookie-based refresh token
  refreshAccessToken(): Observable<{ token: string }> {
    return this.http.post<{ token: string }>(
      `${this.apiUrl}/api/admins/refresh-token`,
      {},
      { withCredentials: true }
    );
  }

  // Store token
  storeTokens(token: string): void {
    localStorage.setItem('adminToken', token);
  }

  getAccessToken(): string | null {
    return localStorage.getItem('adminToken');
  }

  clearTokens(): void {
    localStorage.clear();
    sessionStorage.clear();
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken();
  }

  // Optional: Change password
  changePassword(currentPassword: string, newPassword: string, createdBy: number): Observable<{ message: string }> {
    const body = { currentPassword, newPassword, createdBy };
    return this.http.post<{ message: string }>(`${this.apiUrl}/api/admins/changePassword`, body);
  }

}
