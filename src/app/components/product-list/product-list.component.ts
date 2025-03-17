import { Component, OnInit } from '@angular/core';
import { Product, ProductService } from '../../services/product.service';
import { ActivatedRoute, Router } from '@angular/router';
import { StorageService } from '../../services/StorageService.service';
import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { FilterSidebarComponent } from '../layout/filter-sidebar/filter-sidebar.component';
import { MatTableDataSource } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-productlist',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    FooterComponent,
    MatIconModule,
    MatCardModule,
    FilterSidebarComponent,
  ],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css',
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  activeCategoryId: number = 0;
  dataSource = new MatTableDataSource<Product>();

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
    private storageService: StorageService,
    private router: Router
  ) {}

  ngOnInit(): void {
    console.log('ProductListComponent');
    const selectedProductName = this.storageService.get('productName');
    if (selectedProductName) {
      console.log(selectedProductName);
      this.searchProductsByName(selectedProductName);
    }
    else {
      const categoryIdFromStorage = this.storageService.get('activeCategoryId');
      if (categoryIdFromStorage) {
        this.activeCategoryId = Number(categoryIdFromStorage);
      }

      // If there's no category ID (or it is zero), fetch all active products
      if (this.activeCategoryId === 0) {
        this.getAllActiveProducts();
      } else {
        this.getAllProductsByCategory(this.activeCategoryId);
      }
    }
  }

  getAllActiveProducts() {
    this.productService.getActiveProducts().subscribe((result) => {
      if (result) {
        this.products = result;
        console.log(this.products);
      } else {
        this.products = [];
      }
    });
  }

  getAllProductsByCategory(catId: number) {
    // Assuming you have a method in your service to get products by category
    this.productService.getProductsByCategoryId(catId).subscribe((result) => {
      if (result) {
        this.products = result;
        console.log(this.products);
      } else {
        this.products = [];
      }
    });
    this.storageService.remove('activeCategoryId');
  }

  getProductsBySubcategory() {}

  searchProductsByName(prodName: string) {
    this.productService.getActiveProductByName(prodName).subscribe((result) => {
      if (result) {
        this.products = result;
        console.log(result);
      } else {
        this.products = [];
      }
    });
    this.storageService.remove('productName');
  }

  getImageSrc(image: string | null): string {
    if (!image) {
      return 'assets/default-image.png'; // ✅ Fallback image
    }
    if (image.startsWith('http')) {
      return image; // ✅ If it's already a URL, return as is.
    }
    return `data:image/png;base64,${image}`; // ✅ Convert Base64 to image source
  }

  goToProductDetails(productid: number) {
    this.storageService.set('productid', productid.toString());
    this.router.navigate(['product-details']);
  }
}
