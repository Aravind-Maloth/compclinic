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
    // Subscribe to the userName$ observable
    this.authService.userName$.subscribe(name => {
      // If name is null or undefined, try to get it from localStorage
      if (!name) {
        this.username = localStorage.getItem('username');
      } else {
        this.username = name;
      }
    });
  }

  changePassword() {
    console.log("password change..");
    this.router.navigate(['/admin/change-password']);
  }

  logout() {
    // Clear localStorage if necessary
    localStorage.removeItem('username');
    this.router.navigate(['/login']);
  }
}
