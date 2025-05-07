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
    private http: HttpClient
  ) {
    // ⏱ Idle starts after 10 min of no activity
    this.idle.setIdle(120);     // User is considered idle after 2 minutes of inactivity
    this.idle.setTimeout(10); 
    this.idle.setInterrupts(DEFAULT_INTERRUPTSOURCES);

    this.idle.onTimeout.subscribe(() => {
      console.warn(' Idle timeout reached. Logging out.');
      this.logoutWithSnackbar('Your session has expired due to inactivity.');
    });

    this.idle.onInterrupt.subscribe(() => {
      console.log(' User activity detected.');
      this.refreshAccessToken(); // Refresh token on activity
    });
  }

  startWatching() {
    this.idle.watch();

    // Optional: you may still keep this if you want proactive refresh
    this.refreshInterval = setInterval(() => {
      console.log('⏳ Scheduled token refresh...');
      this.refreshAccessToken();
    }, 10 * 60 * 1000); // Every 10 min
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
      error: (err) => {
        console.error('Refresh token invalid or expired. Logging out silently.');
        this.logoutSilently();
      }
    });
  }

  private logoutSilently() {
    localStorage.clear();
    sessionStorage.clear();
    this.http.post('http://34.233.136.131:8080/api/admins/logout', {}, { withCredentials: true }).subscribe();
    this.router.navigate(['/login']);
  }

  private logoutWithSnackbar(message: string) {
    localStorage.clear();
    sessionStorage.clear();

    // 🔒 Block all interaction
    this.addBlockerOverlay();

    // 📤 Notify backend logout
    this.http.post('http://34.233.136.131:8080/api/admins/logout', {}, { withCredentials: true }).subscribe();

    // 🧾 Show snackbar
    const snackRef = this.snackBar.open(message, 'OK', {
      duration: 10000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: 'idle-snackbar'
    });

    // 🚪 On dismiss or click, redirect to login
    snackRef.onAction().subscribe(() => {
      this.removeBlockerOverlay();
      this.router.navigate(['/login']);
    });

    snackRef.afterDismissed().subscribe(() => {
      this.removeBlockerOverlay();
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
    blocker.style.zIndex = '9999';
    blocker.style.pointerEvents = 'all';
    blocker.style.cursor = 'not-allowed';
    document.body.appendChild(blocker);
  }

  private removeBlockerOverlay() {
    const blocker = document.getElementById('ui-blocker');
    if (blocker) {
      document.body.removeChild(blocker);
    }
  }
  
  
}
