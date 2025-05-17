import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, OnInit } from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { ActivatedRoute, NavigationEnd, Router, RouterModule, UrlSegment } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';
import { filter } from 'rxjs';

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
  activeReportType: string = '';

  constructor(
    private _eref: ElementRef,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.checkScreenSize();

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        const currentUrlTree = this.router.parseUrl(this.router.url);
        const queryType = currentUrlTree.queryParams['type'];
        this.activeReportType = queryType?.toUpperCase() || '';
      });
  }

  @HostListener('window:resize', [])
  onWindowResize() {
    this.checkScreenSize();
  }

  checkScreenSize(): void {
    this.isMobile = window.innerWidth <= 834;
    this.sidebarOpened = !this.isMobile;
  }

  toggleSidebar(): void {
    this.sidebarOpened = !this.sidebarOpened;
  }

  toggleReportsDropdown(event: MouseEvent): void {
    event.stopPropagation();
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

  selectReportType(type: string): void {
    this.activeReportType = type;
    this.closeReportsDropdown();
  }
  

  isReportActive(type: string): boolean {
    return this.activeReportType === type.toUpperCase();
  }

  isAnyReportActive(): boolean {
    return ['NEW', 'PENDING', 'DELIVERED', 'CANCELLED','ALL'].includes(this.activeReportType);
  }

  getReportLabel(type: string): string {
    switch (type?.toUpperCase()) {
      case 'NEW':
        return 'New Orders';
      case 'PENDING':
        return 'Pending Orders';
      case 'CANCELLED':
      return 'Cancelled Orders';
      case 'DELIVERED':
        return 'Delivered Orders';
      case 'ALL':
        return 'All Reports';
      default:
        return 'Reports';
    }
  }
}
