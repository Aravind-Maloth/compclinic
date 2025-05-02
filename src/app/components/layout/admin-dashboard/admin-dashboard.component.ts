import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { SideNavbarComponent } from '../side-navbar/side-navbar.component';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { TopNavbarComponent } from '../top-navbar/top-navbar.component';
import { jwtDecode } from 'jwt-decode';

@Component({
  standalone: true,
  selector: 'app-admin-dashboard',
  imports: [
    CommonModule,
    SideNavbarComponent,
    RouterModule,
    MatIconModule,
    MatToolbarModule,
    TopNavbarComponent
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent {

}
