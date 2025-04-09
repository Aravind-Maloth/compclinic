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
import { Subcategory, SubcategoryService } from '../../services/subcategory.service';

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
    MatCardModule,
    NavbarComponent,
    FooterComponent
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
  subcategories: Subcategory[] = [];
  selectedSubcategories: number[] = [];
  errorMessage: string = '';
  priceOptions: number[] = [];
  minPrice: number = 0;
  maxPrice: number = 0;
  noResponse: string = "";
  minValue: number = 0;
  maxValue: number = 0;

  
 showSections: { [key: string]: boolean } = {
    price: true,
    brand: true,
    ram: true,
    processor: true,
    battery: true
  };


  constructor(
    private productService: ProductService,
    private subcategoryService: SubcategoryService,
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
      this.route.queryParams.subscribe(params => {
        this.activeCategoryId = +params['categoryId'];
        console.log('Active Category ID:', this.activeCategoryId);
               
      });
      console.log("active categoryId:"+this.activeCategoryId);
      // If there's no category ID (or it is zero), fetch all active products
      if (this.activeCategoryId === 0) {
        this.getAllActiveProducts();
      } else {
        this.getSubCategoriesByCategory(this.activeCategoryId);
        this.getAllProductsByCategory(this.activeCategoryId);
      }
    }
  }

  getAllActiveProducts() {
    this.productService.getActiveProducts().subscribe((result) => {
      if (result) {
        this.products = result;
        console.log(this.products);
        this.updatePriceOptions();
      } else {
        this.products = [];
        this.noResponse ="No Products Available";
      }
    });
  }
  toggleHeart(state: boolean) {
    this.isHovered = state;
  }

  getSubCategoriesByCategory(catId:number){
    console.log("getSubCategoriesByCategory:"+catId)
  this.subcategoryService.getActiveSubCategories(catId).subscribe((result) => {
    if (result && result.length > 0) {
      console.log("records are there..")
      this.subcategories = result.map(subcategory => ({
        ...subcategory, 
        selected: false  // Add a selected property for checkboxes
      }));
      console.log("Updated Subcategories:", this.subcategories);
    } else {
      this.subcategories = [];
      this.noResponse ="No Products Available";
    }
    });
  }

  getAllProductsByCategory(catId: number) {

    this.productService.getProductsByCategoryId(catId).subscribe((result) => {
      if (result) {
        this.products = result;
        console.log(this.products);
        this.updatePriceOptions();
      } else {
        this.products = [];
        this.noResponse ="No Products Available";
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
        this.noResponse ="No Products Available";
      }
    });
    this.storageService.remove('productName');
  }

  getImageSrc(product: Product | string): string {
    console.log("getImageSrc");
    if (typeof product === 'string') {
      return product || 'assets/default-image.png'; // Return the string URL or default image if empty
    }
    if (product.imageUrls && product.imageUrls.length > 0) {
      return product.imageUrls[0]; // Return the first image from the product
    }
    return 'assets/default-image.png'; // Return default image if no images available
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


  toggleSection(section: string) {
    this.showSections[section] = !this.showSections[section];
  }

  updatePriceOptions() {
    this.priceOptions = [0, ...Array.from(new Set(this.products.map(p => p.price))).sort((a, b) => a - b)];

    console.log('Extracted Prices:', this.priceOptions); // Debugging
  
    if (this.priceOptions.length > 0) {
      this.minPrice = 0;
      this.maxPrice = this.priceOptions[this.priceOptions.length - 1];
      this.minValue = 0;
      this.maxValue = this.priceOptions[this.priceOptions.length - 1];
    } else {
      this.minPrice = 0;
      this.maxPrice = 0;
    }
  
    console.log(`Min Price: ${this.minPrice}, Max Price: ${this.maxPrice}`); // Debugging
  }
  
  onPriceChange() {
    console.log("onPriceChange...");
    const min = Number(this.minPrice);
    const max = Number(this.maxPrice);

    if (min > max) {
        console.log('Min price cannot be greater than Max price.');
        this.errorMessage = 'Min price cannot be greater than Max price.';

        // Use setTimeout to revert the dropdown's selected value
        setTimeout(() => {
            this.minPrice = this.minValue; // Restore previous valid value
            this.maxPrice = this.maxValue; // Restore previous valid value
        });
    } else {
        this.errorMessage = '';
        this.minValue = this.minPrice; 
        this.maxValue = this.maxPrice;
        this.filterProductsByPrice(this.minPrice, this.maxPrice, this.selectedSubcategories, this.brandSearch);
    }   
}
  
  resetPrices() {
    this.minPrice = this.priceOptions[0] || 0;
    this.maxPrice = this.priceOptions[this.priceOptions.length - 1] || 0;
  }

  filterProductsByPrice(minPrice: number, maxPrice: number, brands: number[],brandSearch:string) {
    console.log("minPrice: " + minPrice + " maxPrice: " + maxPrice);
  
    this.productService.getProductsByFilters(minPrice, maxPrice, brands,brandSearch).subscribe((result) => {
      if(result && result.length > 0){
        console.log("if because products are there..");
      this.products = result;
      console.log(`Filtered Products:`, this.products);
      } else {
        console.log("else because no products");
        this.products=[];
        this.noResponse ="No Products Available"; 
        
        console.log("msg:"+this.noResponse);
      }
    });
  }
  

  onSubcategoryChange(subcategoryId: number, event: Event) {
    const isChecked = (event.target as HTMLInputElement).checked;
  
    if (isChecked) {
      this.selectedSubcategories.push(subcategoryId); // Add if checked
    } else {
      this.selectedSubcategories = this.selectedSubcategories.filter(id => id !== subcategoryId); // Remove if unchecked
    }
  
    console.log("Selected Subcategories:", this.selectedSubcategories);

    this.onPriceChange();
  }

onSearchChange(searchValue: string) {
  console.log('Search Value:', searchValue);
  this.onPriceChange();

}

clearFilters() {
  this.minPrice = this.priceOptions[0] || 0;
  this.maxPrice = this.priceOptions[this.priceOptions.length - 1] || 0;
  this.minValue = this.minPrice;
  this.maxValue = this.maxPrice;
  this.selectedSubcategories = []; // Clear selected subcategories
  this.brandSearch = '';
  this.errorMessage = '';

  this.getAllActiveProducts();
}

}
