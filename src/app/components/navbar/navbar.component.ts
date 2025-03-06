import { CommonModule } from '@angular/common';
import { Component, ViewChild } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';  
import { MatFormFieldModule } from '@angular/material/form-field'; 
import { MatInputModule } from '@angular/material/input';  
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { AboutusComponent } from '../aboutus/aboutus.component';
import { RouterModule } from '@angular/router';
import { AdminLoginComponent } from '../admin-login/admin-login.component';


@Component({
  selector: 'app-navbar',
  imports: [
    CommonModule,
    MatToolbarModule,  
    MatFormFieldModule,  
    MatInputModule,  
    MatIconModule, 
    MatSidenavModule, 
    RouterModule,
    // AdminLoginComponent,
    MatButtonModule  
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {
 

}
