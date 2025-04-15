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

@Component({
  selector: 'app-changepassword',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,  // ✅ Add this to fix formGroup error
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatFormFieldModule
  ],
  templateUrl: './changepassword.component.html',
  styleUrl: './changepassword.component.css'
})
export class ChangepasswordComponent implements OnInit{

  errorMessage: string="";
  ngOnInit(): void {
    console.log("called///");
  }


  changePasswordForm: FormGroup;
  //apiUrl = 'http://localhost:8080/api/admins/passwordChange';

  constructor(private fb: FormBuilder, private http: HttpClient,
    private loginService: LoginService,
    private router: Router
  ) {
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
      alert('Please fill in all required fields.');
      return;
    }

     const { currentPassword, newPassword, confirmNewPassword } = this.changePasswordForm.value;

    if (newPassword !== confirmNewPassword) {
      this.errorMessage = 'New password and confirm password do not match.';
      return;
    }

    const adminId = localStorage.getItem('adminId');
    const id = adminId ? parseInt(adminId, 10) : 0 ;
    this.loginService.changePassword(currentPassword, newPassword,id).subscribe(
      (data) => {
        console.log("Success response:", data);
        //alert(data.message);
        this.errorMessage= data.message;
        if(data.message=="Password Updated Successfully..."){
          this.router.navigate(['/login']);
        }

      },
      (error) => {
        console.log("Error response:", error);
        alert('Error occurred: ' + (error.error?.message || 'Unexpected error'));
      }
    );

  }
}
