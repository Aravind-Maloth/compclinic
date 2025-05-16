import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LoginService } from '../../services/login.service';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { AuthService } from '../../services/auth.service';
import { StorageService } from '../../services/StorageService.service';
import { jwtDecode } from 'jwt-decode';
import { SessionService } from '../../services/session.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
  ],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.css'
})
export class AdminLoginComponent {
  loginForm: FormGroup;
  errorMessage: string = '';
  hidePassword: boolean = true;
  hideNavDtails: boolean = false;

  constructor(
    private fb: FormBuilder,
    private loginService: LoginService,
    private router: Router,
    private authService: AuthService,
    private sessionService: SessionService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(){
    this.authService.setHideNavDetails(true);

  //  this.authService.setUserName('');
  //  localStorage.setItem('username','');
  }

  togglePasswordVisibility() {
    this.hidePassword = !this.hidePassword;
  }

  login() {
    if (this.loginForm.valid) {
      this.loginService.login(this.loginForm.value, true).subscribe({
        next: (response) => {
          const token = response.token;

          if (!token) {
            this.errorMessage = 'No token returned from server.';
            return;
          }

          this.loginService.storeTokens(token);
          this.sessionService.startWatching();

          try {
            const decoded: any = jwtDecode(token);
            const role = decoded.role;

            if (role === 'ROLE_ADMIN') {
              this.authService.setUserName(response.name);
              localStorage.setItem('adminId', response.adminId);
              localStorage.setItem('adminName', response.name);

              // Slight delay ensures token is available before routing
              setTimeout(() => {
                this.router.navigate(['/admin']);
              }, 100);
            } else {
              this.errorMessage = 'Access denied. Admins only.';
              this.loginService.clearTokens();
            }
          } catch (error) {
            console.error('❌ Token decode failed:', error);
            this.errorMessage = 'Invalid token received.';
            this.loginService.clearTokens();
          }
        },
        error: (error) => {
          console.error('❌ Login failed:', error);
          this.errorMessage = 'Invalid credentials. Please try again.';
        }
      });
    }
  }
  
}
