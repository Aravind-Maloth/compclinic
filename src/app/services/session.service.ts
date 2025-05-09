import { Injectable } from '@angular/core';
import { LoginService } from './login.service';
import { Idle, DEFAULT_INTERRUPTSOURCES } from '@ng-idle/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpClient } from '@angular/common/http';
@Injectable({
  providedIn: 'root'
})
export class SessionService {

  private refreshInterval: any;

  constructor(
    private idle: Idle,
    private router: Router,
    private snackBar: MatSnackBar,
    private http: HttpClient,
    private authService: AuthService
  ) {
    
    this.idle.setIdle(120);     
    this.idle.setTimeout(10);   
    this.idle.setInterrupts(DEFAULT_INTERRUPTSOURCES);

    this.idle.onTimeout.subscribe(() => {
      console.warn(' Idle timeout reached. Logging out.');
      this.logoutWithSnackbar('Your session has expired due to inactivity.');
    });

    this.idle.onInterrupt.subscribe(() => {
      console.log(' User activity detected.');
      this.refreshAccessToken();
    });
  }

  startWatching() {
    this.idle.watch();
    this.refreshInterval = setInterval(() => {
      console.log(' Scheduled token refresh');
      this.refreshAccessToken();
    }, 10 * 60 * 1000);
  }

  stopWatching() {
    this.idle.stop();
    clearInterval(this.refreshInterval);
  }

  private refreshAccessToken() {
    this.http.post<{ accessToken: string }>(
      'http://34.233.136.131:8080/api/admins/refresh-token',
      {},
      { withCredentials: true }
    ).subscribe({
      next: (res) => {
        console.log(' Access token refreshed:', res.accessToken);
        localStorage.setItem('adminToken', res.accessToken);
      },
      error: () => {
        console.warn(' Refresh token expired. Silent logout.');
        this.logoutSilently();
      }
    });
  }

  private logoutSilently() {
    //  Preserve cart-related keys
    const preservedKeys = ['productids', 'checkoutCart', 'wishlist'];
    const preservedData: { [key: string]: string | null } = {};
    preservedKeys.forEach(key => {
      preservedData[key] = localStorage.getItem(key);
    });
  
    localStorage.clear();
    sessionStorage.clear();
    Object.entries(preservedData).forEach(([key, value]) => {
      if (value !== null) {
        localStorage.setItem(key, value);
      }
    });
  
    this.authService.clearUser();
  
    this.http.post('http://34.233.136.131:8080/api/admins/logout', {}, { withCredentials: true }).subscribe();
    this.router.navigate(['/login']);
  }
  

  private logoutWithSnackbar(message: string) {
    const preservedKeys = ['productids', 'checkoutCart'];
    const preservedData: { [key: string]: string | null } = {};
    preservedKeys.forEach(key => {
      preservedData[key] = localStorage.getItem(key);
    });
  
    localStorage.clear();
    sessionStorage.clear();
    Object.entries(preservedData).forEach(([key, value]) => {
      if (value !== null) {
        localStorage.setItem(key, value);
      }
    });
  
    this.authService.clearUser(); //  Clear username from BehaviorSubject
  
    this.addBlockerOverlay();
  
    this.http.post('http://34.233.136.131:8080/api/admins/logout', {}, { withCredentials: true }).subscribe();
  
    const snackRef = this.snackBar.open(message, 'Login', {
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: 'idle-snackbar'
    });
  
    snackRef.onAction().subscribe(() => {
      this.removeBlockerOverlay();
      snackRef.dismiss();
      this.router.navigate(['/login']);
    });
  }

  private addBlockerOverlay() {
    const blocker = document.createElement('div');
    blocker.id = 'ui-blocker';
    blocker.style.position = 'fixed';
    blocker.style.top = '0';
    blocker.style.left = '0';
    blocker.style.width = '100vw';
    blocker.style.height = '100vh';
    blocker.style.backgroundColor = 'rgba(0, 0, 0, 0.3)';
    blocker.style.zIndex = '10000';
    blocker.style.pointerEvents = 'auto';
    blocker.style.cursor = 'not-allowed';
    document.body.appendChild(blocker);
  }

  private removeBlockerOverlay() {
    const blocker = document.getElementById('ui-blocker');
    if (blocker) document.body.removeChild(blocker);
  }
}
