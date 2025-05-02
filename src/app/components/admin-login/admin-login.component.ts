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
  hidePassword: boolean = true;  // Toggle for password visibility

  constructor(private fb: FormBuilder,
              private loginService: LoginService,
              private router: Router,
              private authService: AuthService,
              private storageService: StorageService) {

    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  togglePasswordVisibility() {
    this.hidePassword = !this.hidePassword;
  }

  login() {
    if (this.loginForm.valid) {
      this.loginService.login(this.loginForm.value).subscribe(
        (response) => {
          const token = response.token;
          localStorage.setItem('adminToken', token);
          localStorage.setItem('adminId', response.adminId);
          localStorage.setItem('adminName', response.name);
  
          try {
            const decoded: any = jwtDecode(token);
            const role = decoded.role;
  
            if (role === 'ROLE_ADMIN') {
              this.authService.setUserName(response.name);
              this.router.navigate(['/admin']);
              console.log('Login Success:', response.name);
            } else {
              this.errorMessage = 'Access denied. Admins only.';
              localStorage.clear(); // Clear saved data
            }
          } catch (error) {
            this.errorMessage = 'Invalid token.';
            localStorage.clear(); // Clear on decode failure
          }
        },
        (error) => {
          this.errorMessage = 'Invalid credentials. Please try again.';
        }
      );
    }
  }
}
