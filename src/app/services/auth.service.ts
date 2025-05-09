import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { SessionService } from './session.service';
import { Injector } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://34.233.136.131:8080/api/admins';
  private _sessionService!: SessionService; 

  constructor(
    private router: Router,
    private http: HttpClient,
    private injector: Injector 
  ) {}

  private get sessionService(): SessionService {
    if (!this._sessionService) {
      this._sessionService = this.injector.get(SessionService); // ✅ lazy DI
    }
    return this._sessionService;
  }

  private userNameSubject = new BehaviorSubject<string | null>(null);
  private reportTypeSubject = new BehaviorSubject<string>(''); 

  userName$ = this.userNameSubject.asObservable();
  reportType = this.reportTypeSubject.asObservable();

  setUserName(name: string | null) {
    if (name) {
      localStorage.setItem('username', name);
    } else {
      localStorage.removeItem('username');
    }
    this.userNameSubject.next(name);
  }

  getUserName(): string | null {
    return this.userNameSubject.value;
  }

  clearUser() {
    this.setUserName(null);
  }

  setReportType(value: string) {
    localStorage.setItem('reportType', value);
    this.reportTypeSubject.next(value);
  }

  getReportType(): string {
    return this.reportTypeSubject.value;
  }

  logout(): void {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminName');
    localStorage.removeItem('adminId');
    this.clearUser();
    sessionStorage.clear();

    this.sessionService.stopWatching();

    this.http.post(`${this.apiUrl}/logout`, {}, { withCredentials: true }).subscribe({
      next: () => {
        console.log('✅ Backend logout successful.');
        this.router.navigate(['/login']);
      },
      error: (err: HttpErrorResponse) => {
        console.warn('⚠️ Backend logout failed:', err.message);
        this.router.navigate(['/login']);
      }
    });
  }
}
