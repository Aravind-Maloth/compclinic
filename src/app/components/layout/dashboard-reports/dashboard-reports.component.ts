import { Component, OnInit } from '@angular/core';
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

@Component({
  selector: 'app-dashboard-reports',
  standalone: true,
   imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatToolbarModule,
    NgxChartsModule,
    RouterModule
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

  // Chart Data
  chartData: any[] = [];
  view: [number, number] = [700, 400]; // Chart size

  constructor(
    private categoryService: CategoryService,
    private subcategoryService: SubcategoryService,
    private productService: ProductService,
    private router: Router
  ) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.isDashboardView = event.url === '/admin/admindashboard';
      }
    });
  }

  ngOnInit(): void {
    this.loadCounts();
  }

  loadCounts(): void {
    this.categoryService.getActiveCategoryCount().subscribe(count => {
      this.activeCategoryCount = count;
      this.updateChartData();
    });

    this.subcategoryService.getActiveSubcategoryCount(this.categoryId).subscribe(count => {
      this.activeSubcategoryCount = count;
      this.updateChartData();
    });

    this.productService.getActiveProductCount().subscribe(count => {
      this.activeProductCount = count;
      this.updateChartData();
    });
  }

  updateChartData(): void {
    this.chartData = [
      { name: 'Categories', value: this.activeCategoryCount },
      { name: 'Subcategories', value: this.activeSubcategoryCount },
      { name: 'Products', value: this.activeProductCount }
    ];
  }

  navigateTo(event: Event, path: string) {
    event.stopPropagation(); 
    this.router.navigate([`/admin/${path}`]); 
  }
}
