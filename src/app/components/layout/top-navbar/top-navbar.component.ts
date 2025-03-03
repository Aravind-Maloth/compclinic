import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-top-navbar',
  standalone: true, // Marking it as a standalone component
  imports: [CommonModule, MatMenuModule, MatIconModule, MatButtonModule],
  templateUrl: './top-navbar.component.html',
  styleUrl: './top-navbar.component.css'
})
export class TopNavbarComponent {
  username: string | null = null;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit() {
    this.authService.userName$.subscribe(name => {
      this.username = name;
    });
  }

  changePassword() {
    console.log("password change..")
    this.router.navigate(['/admin/change-password']);
  }

  viewProfile() {
    //this.router.navigate(['/profile']);
  }

  logout() {
    //this.authService.logout();
    //this.router.navigate(['/login']);
  }
}
