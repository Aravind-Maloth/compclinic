import { Component, OnInit } from '@angular/core';
import { Product, ProductService } from '../../services/product.service';
import { ActivatedRoute, Router } from '@angular/router';
import { StorageService } from '../../services/StorageService.service';
import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { FilterSidebarComponent } from '../layout/filter-sidebar/filter-sidebar.component';
import { MatTableDataSource } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';

// import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSliderModule } from '@angular/material/slider';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
// import { MatIconModule } from '@angular/material/icon';
// import { MatButtonModule } from '@angular/material/button';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-productlist',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatCardModule,
    FormsModule,
    ReactiveFormsModule,

    MatSidenavModule,
    MatSliderModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    MatCardModule
],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.css',
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  activeCategoryId: number = 0;
  moreItem: boolean = false;
  isLoading: boolean = false;
  dataSource = new MatTableDataSource<Product>();
  isHovered = false;
  brandSearch: string = '';
  ramSearch: string = '';
  price: number = 0; // Initialize with default value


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
  toggleHeart(state: boolean) {
    this.isHovered = state;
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

  buyNowCart(productid:number){
    console.log("Ffrom home "+productid);

    // Retrieve existing cart data
  let cartProducts = this.storageService.get('productids');

  // Parse it or create a new array if null
  let productIds: number[] = cartProducts ? JSON.parse(cartProducts) : [];

  // Add the new product to the array
  productIds.push(productid);

  // Save the updated array back to local storage
  this.storageService.set('productids', JSON.stringify(productIds));

  // Navigate to cart page
  this.router.navigate(['cartlist']);
  }






  //  side filtration



  brands = [
    { name: 'Apple', count: 20, selected: false },
    { name: 'HP', count: 8, selected: false },
    { name: 'Dell', count: 16, selected: false },
    { name: 'Samsung', count: 4, selected: false },
    { name: 'Lenovo', count: 4, selected: false },
    { name: 'Asus', count: 10, selected: false },
    { name: 'Microsoft', count: 10, selected: false }
  ];

  ramSizes = [
    { size: '256 GB', count: 20, selected: false },
    { size: '128 GB', count: 8, selected: false },
    { size: '64 GB', count: 16, selected: false },
    { size: '32 GB', count: 4, selected: false },
    { size: '48 GB', count: 4, selected: false },
    { size: '12 GB', count: 10, selected: false },
    { size: '36 GB', count: 10, selected: false }
  ];

  filteredBrands() {
    return this.brands.filter(b => b.name.toLowerCase().includes(this.brandSearch.toLowerCase()));
  }

  filteredRamSizes() {
    return this.ramSizes.filter(r => r.size.toLowerCase().includes(this.ramSearch.toLowerCase()));
  }
}
