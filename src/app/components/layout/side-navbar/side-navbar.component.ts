import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, OnInit } from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';

@Component({
  selector: 'app-side-navbar',
  standalone: true,
  imports: [
    CommonModule,
    MatSidenavModule,
    MatListModule,
    RouterModule,
    MatIconModule,
    MatExpansionModule,
  ],
  templateUrl: './side-navbar.component.html',
  styleUrl: './side-navbar.component.css'
})
export class SideNavbarComponent implements OnInit {
  isReportsOpen = false;
  isMobile = false;
  sidebarOpened = true;

  constructor(private _eref: ElementRef) {}

  ngOnInit(): void {
    this.checkScreenSize();
  }

  @HostListener('window:resize', [])
  onWindowResize() {
    this.checkScreenSize();
  }

  checkScreenSize(): void {
    this.isMobile = window.innerWidth <= 834;
    this.sidebarOpened = !this.isMobile; // Close sidebar on mobile by default
  }

  toggleSidebar(): void {
    this.sidebarOpened = !this.sidebarOpened;
  }

  toggleReportsDropdown(): void {
    this.isReportsOpen = !this.isReportsOpen;
  }

  closeReportsDropdown(): void {
    this.isReportsOpen = false;
  }

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: Event): void {
    if (!this._eref.nativeElement.contains(event.target)) {
      this.isReportsOpen = false;
    }
  }
}
