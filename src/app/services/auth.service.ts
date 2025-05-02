import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(private router: Router) {}
  private userNameSubject = new BehaviorSubject<string | null>(null);
  private reportTypeSubject = new BehaviorSubject<string>(''); 
  userName$ = this.userNameSubject.asObservable();
  reportType = this.reportTypeSubject.asObservable();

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

logout(): void {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminName');
  localStorage.removeItem('adminId');
  localStorage.removeItem('username');
  sessionStorage.clear();
  this.router.navigate(['/login']);
}
}
