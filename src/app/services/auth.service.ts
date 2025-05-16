import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { SessionService } from './session.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://23.20.140.103:8080/api/admins';
  constructor(private router: Router,private http: HttpClient,private sessionService: SessionService) {}
  private userNameSubject = new BehaviorSubject<string | null>(null);
  private reportTypeSubject = new BehaviorSubject<string>(''); 
  userName$ = this.userNameSubject.asObservable();
  reportType = this.reportTypeSubject.asObservable();
  private hideNavDetailsSubject = new BehaviorSubject<boolean>(false);
  hideNavDetails$ = this.hideNavDetailsSubject.asObservable();

  setUserName(name: string) {
    localStorage.setItem('username', name);
    this.userNameSubject.next(name);
  }

  getUserName(): string | null {

    return this.userNameSubject.value;
  }


  clearUser() {
    this.userNameSubject.next(null);
    localStorage.removeItem('username');
  }

  setReportType(value: string) {
    localStorage.setItem('reportType', value);
    this.reportTypeSubject.next(value);
  }

  getReportType(): string {
    return this.reportTypeSubject.value;
  }

  setHideNavDetails(value: boolean) {
    this.hideNavDetailsSubject.next(value);
  }
  
  getHideNavDetails(): boolean {
    return this.hideNavDetailsSubject.value;
  }

  logout(): void {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminName');
    localStorage.removeItem('adminId');
    localStorage.removeItem('username');
    sessionStorage.clear();
    

    // 2. Stop idle watcher
    this.sessionService.stopWatching();
    
    this.http.post(`${this.apiUrl}/logout`, {}, { withCredentials: true }).subscribe({
      next: () => {
        console.log(' Backend logout successful. Cookie cleared.');
        this.router.navigate(['/login']); //  move inside here
      },
      error: (err: HttpErrorResponse) => {
        console.warn(' Backend logout failed.', err.message);
        this.router.navigate(['/login']); // still redirect on failure
      }
    });
  }
  
}
