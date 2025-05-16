import { Component, HostListener, OnInit } from '@angular/core';
import { CategoryService } from '../../../services/category.service';
import { SubcategoryService } from '../../../services/subcategory.service';
import { ProductService } from '../../../services/product.service';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SideNavbarComponent } from '../side-navbar/side-navbar.component';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { TopNavbarComponent } from '../top-navbar/top-navbar.component';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { Color, ScaleType } from '@swimlane/ngx-charts';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-dashboard-reports',
  standalone: true,
   imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatToolbarModule,
    NgxChartsModule,
    RouterModule,
    MatProgressSpinnerModule
],
  templateUrl: './dashboard-reports.component.html',
  styleUrl: './dashboard-reports.component.css'
})
export class DashboardReportsComponent implements OnInit {
  categoryId: number = 1;
  subcategoryCount: number = 0;
  activeCategoryCount: number = 0;
  activeSubcategoryCount: number = 0;
  activeProductCount: number = 0;
  isDashboardView: boolean = true;
  chartView: [number, number] = [760, 450];
  chartData: any[] = [];
  barPadding = 150;
  newOrderCount = 0;
  pendingOrderCount   = 0; 
  deliveredOrderCount = 0;
  loading: Boolean = false;

  constructor(
    private categoryService: CategoryService,
    private subcategoryService: SubcategoryService,
    private productService: ProductService,
    private router: Router,
    private authService: AuthService
  ) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.isDashboardView = event.url === '/admin/admindashboard';
      }
    });
  }

  @HostListener('window:resize', ['$event'])
onResize() {
  const w = window.innerWidth;
  if (w < 480){
    this.chartView = [w - 60, 240];
    this.barPadding = 20;   // <-- new
  } else if (w < 768){
    this.chartView = [w - 80, 320];
    this.barPadding = 40;
  } else if (w < 1024){
    this.chartView = [w - 120, 380];
    this.barPadding = 60;
  } else {
    this.chartView = [760, 450];
    this.barPadding = 150;
  }
}
ngOnInit(): void {
  this.onResize();   // set initial chart size
  this.loadCounts(); // fetch counts & build the chart
  this.authService.setHideNavDetails(false);

}

  loadCounts(): void {
    this.loading = true;
    this.categoryService.getActiveCategoryCount().subscribe(count => {
      this.activeCategoryCount = count;
      this.updateChartData();
    });

    this.subcategoryService.getActiveSubcategoryCount(this.categoryId).subscribe(count => {
      this.activeSubcategoryCount = count;
      this.updateChartData();
    });

    this.productService.getActiveProductCount().subscribe(count => {
      if (!isNaN(count)) {
      this.activeProductCount = count;
      this.updateChartData();
      }
    });

    this.productService.getReportsCount().subscribe((data) => {
        this.newOrderCount = data?.newOrders;
        this.pendingOrderCount = data?.pendingOrders;
        this.deliveredOrderCount = data?.deliveredOrders;
        console.log("newOrderCount:"+this.newOrderCount);
        this.loading = false;
      },
      (error) => {
        this.loading = false;
        console.error('Error fetching reports', error);
      });
  }

  updateChartData(): void {
    this.chartData = [
      { name: 'Product Types', value: this.activeCategoryCount },
      { name: 'Product Brands', value: this.activeSubcategoryCount },
      { name: 'Products', value: this.activeProductCount }
    ];
  }

  navigateTo(event: Event, path: string, type?: string) {
    event.stopPropagation();
    const navigationExtras = type ? { queryParams: { type } } : {};
    this.router.navigate([`/admin/${path}`], navigationExtras);
  }


  customColorScheme = {
    domain: ['#78c2c4', '#0b72b9', '#9b5fa3']
  };

  getColor(category: string): string {
    const colorMap: Record<string, string> = {
      Categories: '#a63636',
      Subcategories: '#6699ff',
      Products: '#9166a0'
    };

    return colorMap[category] || '#000';  // Default to black if not found
  }



}

