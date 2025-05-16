import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { Category, CategoryService } from '../../services/category.service';

import { StorageService } from '../../services/StorageService.service';
import { MatMenuModule } from '@angular/material/menu';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-footer',
  imports: [   RouterModule,
               MatMenuModule,
               CommonModule
  ],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {
  copyrightText = 'All Copyrights Reserved to Computer Clinic @ 2025 Designed by ClientServer Technology Solutions';
  categories: Category[]=[];

  constructor(private router: Router,
                private service: CategoryService
    ) {}
  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories() {
    this.service.getUserActiveCategories().subscribe(
      (data) => {
        this.categories = data.slice(0,5);
      },
      (error) => {
        console.error('Error fetching products', error);
      }
    );
  }

  goToCategory(categoryId: number | undefined) {
    if (categoryId !== undefined) {
    this.router.navigate(['product-list'], {
      queryParams: { categoryId: categoryId }
    });

    }
  }
}
