import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { LoginService } from '../../../services/login.service';
import { Router } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-changepassword',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSnackBarModule  
  ],
  templateUrl: './changepassword.component.html',
  styleUrl: './changepassword.component.css'
})
export class ChangepasswordComponent implements OnInit{

  errorMessage: string="";
  ngOnInit(): void {
  }


  changePasswordForm: FormGroup;
  //apiUrl = 'http://23.20.140.103:8080/api/admins/passwordChange';

  constructor(
    private fb: FormBuilder,
     private http: HttpClient,
    private loginService: LoginService,
    private router: Router,
    private snackBar: MatSnackBar  ) {
    this.changePasswordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmNewPassword: ['', Validators.required]
    });
  }

  get newPassword() {
    return this.changePasswordForm.get('newPassword');
  }

  changePassword() {
    if (this.changePasswordForm.invalid) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }
  
    const { currentPassword, newPassword, confirmNewPassword } = this.changePasswordForm.value;
  
    if (newPassword !== confirmNewPassword) {
      this.errorMessage = 'New password and confirm password do not match.';
      return;
    }
  
    this.errorMessage = ''; 
  
    const adminId = localStorage.getItem('adminId');
    const id = adminId ? parseInt(adminId, 10) : 0;
  
    this.loginService.changePassword(currentPassword, newPassword, id).subscribe(
      (data) => {
        if (data.message === "Password Updated Successfully...") {
          this.snackBar.open('Password changed successfully.Redirecting to login..', 'close', {
            duration: 2000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['snackbar-success']
          });
  
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 3000);
        } else {
          this.errorMessage = data.message || 'Failed to change password.';
        }
      },
      (error) => {
        this.errorMessage = error.error?.message || 'Unexpected error occurred.';
      }
    );
  }
  
  
}
