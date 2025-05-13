import { Component, HostListener, OnInit } from '@angular/core';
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
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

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
    FooterComponent,
    MatProgressSpinnerModule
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
  priceRanges: { start: number, end: number | null; count: number }[] = [];
  selectedPriceRange: { start: number, end: number | null } | null = null;
  filteredProducts: Product[] = [];
  subcategoryIds:number[] = [];
  loading: boolean = false;
  highestValue: any;
  productId:any;
  product: any;
  quantityMap: { [productId: number]: number } = {};

  showSections: { [key: string]: boolean } = {
    price: true,
    brand: true
  };
isMobileView = false;

  wishlist: number[] = [];
  hoveredProductId: number | null | undefined;

  sidebarVisible = true;
  lastScrollTop = 0;

  constructor(
    private productService: ProductService,
    private subcategoryService: SubcategoryService,
    private route: ActivatedRoute,
    private storageService: StorageService,
    private router: Router,
    private snackBar: MatSnackBar,
  ) {}

async ngOnInit(): Promise<void> {
  //  Handle Cart
  const storedProductIds = await this.storageService.get('productids');
  if (storedProductIds) {
    const productIds: number[] = JSON.parse(storedProductIds);
    if (productIds.length > 0) {
      for (const id of productIds) {
        console.log("productId:", id);
        this.productService.getProductById(id).subscribe((result) => {
          if (result) {
            console.log("quantity Map Value...", this.quantityMap[id]);
            this.quantityMap[id] = (this.quantityMap[id] || 0) + 1;
          }
        });
      }
    }
  }

  // Handle selected product name (must await)
  const selectedProductName = await this.storageService.get('productName');
  if (selectedProductName) {
    console.log("Selected product name:", selectedProductName);
    this.searchProductsByName(selectedProductName);
  } else {
    //  Fallback: Load category & products based on query params
    this.route.queryParams.subscribe(params => {
      this.activeCategoryId = +params['categoryId'];
      console.log('Active Category ID:', this.activeCategoryId);

      if (this.activeCategoryId === 0) {
        console.log("Category is 0 - show all");
        this.getAllActiveProducts();
      } else {
        console.log("Valid category - fetch category/subcategory products");
        this.getSubCategoriesByCategory(this.activeCategoryId);
        this.getAllProductsByCategory(this.activeCategoryId);
      }
    });
  }

  //  Misc
  this.updateWishlist();
  this.checkScreenSize();
  window.addEventListener('resize', this.checkScreenSize.bind(this));
}


  getAllActiveProducts() {
    this.isLoading = true;
    this.productService.getActiveProducts().subscribe((result) => {
      this.isLoading = false;
      if (result) {
        this.products = result;
        this.dataSource.data = result;
        this.updatePriceOptions();
      } else {
        this.products = [];
        this.noResponse = "No Products Available";
      }
    }, error => {
      this.isLoading = false;
    });
  }



  toggleHeart(productId: number, isHovered: boolean) {
    this.hoveredProductId = isHovered ? productId : 0;
  }


  getSubCategoriesByCategory(catId:number){
    this.loading = true;
    console.log("getSubCategoriesByCategory:"+catId)
  this.subcategoryService.getUserActiveSubCategories(catId).subscribe((result) => {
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
    this.loading = false;
    });
  }

  getAllProductsByCategory(catId: number) {
console.log("getAllProductsByCategory...")
this.loading = true;
    this.productService.getUserProductsByCategoryId(catId).subscribe((result) => {
      if (result) {
        this.products = result;
        this.filteredProducts = [...this.products];
        this.dataSource.data = this.filteredProducts;
        console.log(this.products);
        this.updatePriceOptions();
      } else {
        this.products = [];
        this.noResponse ="No Products Available";
      }
      this.loading = false;
    });
    this.storageService.remove('activeCategoryId');
  }

  //getProductsBySubcategory() {}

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

    this.router.navigate(['product-details'], {
      queryParams: { productId: productid }
    });
  }

 async buyNowCart(productid: number) {
    const cartProducts = await this.storageService.get('productids');
    let productIds: number[] = cartProducts ? JSON.parse(cartProducts) : [];

    // Add the new product to the array
    productIds.push(productid);

    // Save the updated array back to local storage
    await this.storageService.set('productids', JSON.stringify(productIds));

    // Navigate to cart page
    this.router.navigate(['cartlist']);
  }


  toggleSection(section: string) {
    this.showSections[section] = !this.showSections[section];
  }

  updatePriceOptions() {
    this.loading = true;
    const prices = this.dataSource.data.map(p => p.price);
    if (prices.length === 0) {
      this.priceRanges = [];
      return;
    }

    const min = Math.floor(Math.min(...prices));
    const max = Math.ceil(Math.max(...prices));

    this.minPrice = min;
    this.maxPrice = max;
    this.highestValue = max;

    const uniquePrices = Array.from(new Set(prices)).sort((a, b) => a - b);

    // If all prices are same or range is too small, show a single range
    if (uniquePrices.length === 1 || max - min < 1000) {
      this.priceRanges = [{
        start: 0,
        end: null,
        count: prices.length
      }];
      return;
    }

    // Dynamically decide how many ranges we want (max 4–6 ranges)
    let rangeCount = Math.min(6, uniquePrices.length);
    const step = Math.ceil((max - min) / rangeCount);

    this.priceRanges = [];
    let usedRanges = new Set<string>();

    for (let i = 0; i < rangeCount; i++) {
      const start = i === 0 ? 0 : this.roundToNearest(min + step * i, 1000);
      const end = i < rangeCount - 1
        ? this.roundToNearest(min + step * (i + 1) - 1, 1000)
        : null;

      const rangeKey = `${start}-${end ?? 'above'}`;
      if (usedRanges.has(rangeKey)) continue; // skip duplicate ranges
      usedRanges.add(rangeKey);

      const count = this.products.filter(p => {
        if (end !== null) return p.price >= start && p.price <= end;
        return p.price >= start;
      }).length;

      if (count > 0) {
        this.priceRanges.push({ start, end, count });
      }
    }
    this.loading = false;
  }

  roundToNearest(value: number, base: number): number {
    return Math.ceil(value / base) * base;
  }

  onPriceChange() {
    console.log("onPriceChange...");
    this.loading=true;

    if (!this.selectedSubcategories || this.selectedSubcategories.length === 0) {
      console.log("No subcategories selected");
      const allSubcategoryIds: number[] = this.subcategories.map(sc => sc.subcategoryId);
      this.subcategoryIds = allSubcategoryIds;
     // this.maxValue = this.highestValue;
    }


    console.log("minP:"+this.minPrice+" maxP:"+this.maxPrice);
    console.log("this.selectedSubcategories:"+this.selectedSubcategories);
        this.errorMessage = '';
        // this.minValue = this.minPrice;
        // this.maxValue = this.maxPrice;
        if (!this.selectedSubcategories || this.selectedSubcategories.length === 0) {
          this.filterProductsByPrice(this.minValue, this.maxValue, this.subcategoryIds, this.brandSearch);
        } else {
          this.filterProductsByPrice(this.minValue, this.maxValue, this.selectedSubcategories, this.brandSearch);
        }

}

  resetPrices() {
    this.minPrice = this.priceOptions[0] || 0;
    this.maxPrice = this.priceOptions[this.priceOptions.length - 1] || 0;
  }

  filterProductsByPrice(minPrice: number, maxPrice: number, brands: number[],brandSearch:string) {
    console.log("minPrice: " + minPrice + " maxPrice: " + maxPrice);

    this.productService.getUserProductsByFilters(minPrice, maxPrice, brands,brandSearch).subscribe((result) => {
      if(result && result.length > 0){
        this.loading=false;
        console.log("if because products are there..");
      this.products = result;
      this.filteredProducts = this.products;
      this.dataSource.data = this.products;
      console.log(`Filtered Products:`, result);
      } else {
        this.loading=false;
        console.log("else because no products");
        this.products=[];
        this.filteredProducts = [];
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

    //this.onPriceChange();
  }

onSearchChange(searchValue: string) {
  console.log('Search Value:', searchValue);
  this.onPriceChange();
}

clearFilters() {
  // this.minPrice = this.priceOptions[0] || 0;
  // this.maxPrice = this.priceOptions[this.priceOptions.length - 1] || 0;
  // this.minValue = this.minPrice;
  // this.maxValue = this.maxPrice;
  // this.errorMessage = '';
  this.selectedSubcategories = []; // Clear selected subcategories
  this.brandSearch = '';
  this.errorMessage = '';

  this.getSubCategoriesByCategory(this.activeCategoryId);
  this.getAllProductsByCategory(this.activeCategoryId);
}

applyFilters(){
  this.onPriceChange();
}

onPriceRangeSelect(range: { start: number, end: number | null }) {
  this.selectedPriceRange = range;

  const selectedMin = range.start;
  const selectedMax = range.end ?? 0;

  console.log("Selected Price Range:", selectedMin, selectedMax);
  // this.minPrice = selectedMin;
  // this.maxPrice = selectedMax;

  this.minValue = selectedMin;
  this.maxValue = selectedMax;

  //this.onPriceChange();
}

applyFilter(event: Event) {
  console.log("input:"+(event.target as HTMLInputElement).value.trim().toLowerCase());
  this.brandSearch = (event.target as HTMLInputElement).value.trim().toLowerCase();
  console.log("search:"+this.brandSearch);

  this.filteredProducts = this.products.filter(product =>
    product.productName && product.productName.toLowerCase().includes(this.brandSearch)
  );
  if(this.filteredProducts.length ===0){
    this.noResponse = "No Products Available";
  }
  this.dataSource.data = this.filteredProducts;
  if(this.brandSearch==''){

  }
}

async addToCart(stock: number, productId: number): Promise<void> {
  console.log("Adding to cart:", productId);
  console.log("stock:", stock);
  console.log("qMAP:", this.quantityMap[productId]);

  //  Check if quantity exceeds stock
  if (this.quantityMap[productId] === stock) {
    console.log("If...");
    this.snackBar.open(
      'Cannot add quantity to cart because it exceeds the stock count.',
      'Dismiss',
      {
        duration: 4000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['snackbar-warning']
      }
    );
    return;
  }

  try {
    //  Await getting from async storage
    const storedProductIds = await this.storageService.get('productids');
    let productIds: number[] = storedProductIds ? JSON.parse(storedProductIds) : [];

    //  Increment quantity safely
    this.quantityMap[productId] = (this.quantityMap[productId] || 0) + 1;

    //  Add product to cart
    productIds.push(productId);

    //  Save back to storage with await
    await this.storageService.set('productids', JSON.stringify(productIds));

    //  Update cart count (assuming it's synchronous)
    this.storageService.updateCartCount();

    //  Show success snackbar
    const snackBarRef = this.snackBar.open('Product added to cart Successfully!', 'View Cart', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['snackbar-success']
    });

    snackBarRef.onAction().subscribe(() => {
      this.router.navigate(['cartlist']);
    });

  } catch (error) {
    console.error('Error in addToCart:', error);
    this.snackBar.open('An error occurred while adding the product to cart.', 'Dismiss', {
      duration: 4000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['snackbar-error']
    });
  }
}


async toggleWishlist(productId: number): Promise<void> {
  console.log("wishlist id:", productId);

  try {
    //  Await retrieval of wishlist from async storage
    const stored = await this.storageService.get('wishlist');
    let productIds: number[] = stored ? JSON.parse(stored) : [];

    const isAlreadyInWishlist = productIds.includes(productId);

    if (isAlreadyInWishlist) {
      //  Remove product from wishlist
      productIds = productIds.filter(id => id !== productId);

      this.snackBar.open('Product removed from wishlist!', 'Dismiss', {
        duration: 4000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['snackbar-warning']
      });

      // Reset hover on removal
      if (this.hoveredProductId === productId) {
        this.hoveredProductId = 0;
      }

    } else {
      //  Add product to wishlist
      productIds.push(productId);

      const snackBarRef = this.snackBar.open('Product added to wishlist!', 'View Wishlist', {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['snackbar-success']
      });

      snackBarRef.onAction().subscribe(() => {
        this.router.navigate(['/wishlist']);
      });

      // Add hover when added
      this.hoveredProductId = productId;
    }

    //  Save updated wishlist
    await this.storageService.set('wishlist', JSON.stringify(productIds));

    //  Update UI state
    this.updateWishlist();

    //  Notify other tabs
    window.dispatchEvent(new Event('storage'));

  } catch (error) {
    console.error('Error toggling wishlist:', error);
    this.snackBar.open('Something went wrong while updating wishlist.', 'Dismiss', {
      duration: 4000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['snackbar-error']
    });
  }
}



async updateWishlist(): Promise<void> {
  const stored = await this.storageService.get('wishlist');
  this.wishlist = stored ? JSON.parse(stored) : [];
}


isInWishlist(productId: number): boolean {
  return this.wishlist.includes(productId);
}

goToCheckout(productId: number): void {
  this.productService.getUserProductById(productId).subscribe((result) => {
    
    this.product = result;  
   
    const taxRate = 0.06625;
    const taxValue = this.product.price * taxRate;
    const totalPriceValue =this.product.price * (1.06625);
    
    const cartItem = {
      name: this.product.productName,
      sku: this.product.productId,
      price: this.product.price,
      tax: taxValue.toFixed(2),
      totalPrice: totalPriceValue.toFixed(2),
      quantity:1
    };
   
    localStorage.setItem('checkoutId', JSON.stringify(cartItem));

    this.router.navigate(['checkout-new'], {
      queryParams: { navigate: 'Home' }
    });
  });
}

checkScreenSize() {
  this.isMobileView = window.innerWidth <= 518;
}

// Sample dialog logic
openFilterDialog(section: string) {
  // You can use MatDialog to open a modal with that filter section
  console.log(`Open filter dialog for ${section}`);
}

@HostListener('window:scroll', [])
onScroll(): void {
  const currentScroll = window.pageYOffset || document.documentElement.scrollTop;

  if (currentScroll > this.lastScrollTop && window.innerWidth <= 518) {
    // scrolling down
    this.sidebarVisible = false;
  } else if (currentScroll < this.lastScrollTop && window.innerWidth <= 518) {
    // scrolling up
    this.sidebarVisible = false;
  }

  this.lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
}

toggleSidebar() {
  this.sidebarVisible = true;
}

}
