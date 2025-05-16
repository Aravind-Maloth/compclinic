import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../../services/auth.service';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-top-navbar',
  standalone: true,
  imports: [CommonModule, MatMenuModule, MatIconModule, MatButtonModule],
  templateUrl: './top-navbar.component.html',
  styleUrl: './top-navbar.component.css'
})
export class TopNavbarComponent implements OnInit, OnDestroy {
  username: string | null = null;
  moduleName: string = '';
  private sub!: Subscription;
  hideNavDetails: boolean = true;
  private hideNavSub!: Subscription;



  constructor(private authService: AuthService, private router: Router, private route: ActivatedRoute) {}

  ngOnInit() {
    // Get username
    this.sub = this.authService.userName$.subscribe(name => {
      this.username = name || localStorage.getItem('username');
    });
  
    // Set default module name for Dashboard on login
    const currentUrl = this.router.url;
    if (currentUrl.includes('admin/admindashboard')) {
      this.moduleName = 'Dashboard';
    }
  
    // Subscribe to reportType from AuthService
    this.authService.reportType.subscribe(type => {
      if (type) {
        this.moduleName = this.formatReportType(type);
      }
    });
  
    // Listen for route changes
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        const queryParams = this.route.snapshot.queryParams;
        if (queryParams['type']) {
          const reportType = queryParams['type'];
          this.authService.setReportType(reportType);
          this.moduleName = this.formatReportType(reportType);
        } else {
          const currentUrl = this.router.url;
          this.moduleName = this.getModuleNameFromUrl(currentUrl);
        }
      });

      this.hideNavSub = this.authService.hideNavDetails$.subscribe(hide => {
        this.hideNavDetails = hide;
      });
  }


  private formatReportType(type: string): string {
    switch(type.toLowerCase()) {
      case 'new':
        return 'New Orders';
      case 'pending':
        return 'Pending Reports';
      case 'cancelled':
          return 'Cancelled Orders';
      case 'delivered':
        return 'Delivered Reports';
      case 'all':
        return 'All Reports';
      default:
        return 'Reports';
    }
  }

  getModuleNameFromUrl(url: string): string {
    if (url.includes('admin/admindashboard')) return 'Dashboard';
    if (url.includes('service-categories')) return 'Service Categories';
    if (url.includes('subcategories')) return 'Product Brands';
    if (url.includes('categories')) return 'Product Types';
    if (url.includes('products')) return 'Products';
    if (url.includes('change-password')) return 'Change Password';
    if (url.includes('similarProducts')) return 'Similar Products';
    if (url.includes('login')) return '';
    if (url.includes('tax')) return 'Tax';
    if (url.includes('/admin/reports')) {
      const reportType = localStorage.getItem('reportType');
      return reportType ? this.formatReportType(reportType) : 'Reports';
    }
    return 'Dashboard';
  }

  ngOnDestroy() {
    if (this.sub) this.sub.unsubscribe();
    if (this.hideNavSub) this.hideNavSub.unsubscribe();
  }

  changePassword() {
    this.router.navigate(['/admin/change-password']);
  }

logout(): void {
  this.authService.logout(); //  centralized logout
}
}