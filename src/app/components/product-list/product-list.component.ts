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
  isLoading: boolean = false;
  dataSource = new MatTableDataSource<Product>();
  brandSearch: string = '';
  subcategories: Subcategory[] = [];
  selectedSubcategories: number[] = [];
  priceRanges: { start: number, end: number | null; count: number }[] = [];
  selectedPriceRange: { start: number, end: number | null } | null = null;
  filteredProducts: Product[] = [];
  subcategoryIds: number[] = [];
  loading: boolean = false;
  highestValue: number = 0;
  minValue: number = 0;
  maxValue: number = 0;
  product: any;
  wishlist: number[] = [];
  hoveredProductId: number | null | undefined;
  noResponse: string = '';
  showSections: { [key: string]: boolean } = { price: true, brand: true };
  isMobileView = false;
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

  ngOnInit(): void {
    const selectedProductName = localStorage.getItem('productName');
    if (selectedProductName) {
      this.searchProductsByName(selectedProductName);
    } else {
      this.route.queryParams.subscribe(params => {
        this.activeCategoryId = +params['categoryId'];
        if (this.activeCategoryId === 0) {
          this.getAllActiveProducts();
        } else {
          this.getSubCategoriesByCategory(this.activeCategoryId);
          this.getAllProductsByCategory(this.activeCategoryId);
        }
      });
    }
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
    });
  }

  searchProductsByName(prodName: string) {
    this.productService.getActiveProductByName(prodName).subscribe((result) => {
      if (result) {
        this.products = result;
        this.dataSource.data = result;
      } else {
        this.products = [];
        this.noResponse = "No Products Available";
      }
    });
  }

  getSubCategoriesByCategory(catId: number) {
    this.subcategoryService.getUserActiveSubCategories(catId).subscribe((result) => {
      this.subcategories = result.map(sc => ({ ...sc, selected: false }));
    });
  }

  getAllProductsByCategory(catId: number) {
    this.productService.getUserProductsByCategoryId(catId).subscribe((result) => {
      this.products = result;
      this.filteredProducts = [...this.products];
      this.dataSource.data = this.filteredProducts;
      this.updatePriceOptions();
    });
  }

  updatePriceOptions() {
    const prices = this.products.map(p => p.price);
    if (prices.length === 0) return;
    const min = Math.floor(Math.min(...prices));
    const max = Math.ceil(Math.max(...prices));
    this.highestValue = max;
    const step = Math.ceil((max - min) / 6);
    this.priceRanges = Array.from({ length: 6 }, (_, i) => {
      const start = i === 0 ? 0 : min + i * step;
      const end = i === 5 ? null : min + (i + 1) * step - 1;
      const count = this.products.filter(p => end ? p.price >= start && p.price <= end : p.price >= start).length;
      return { start, end, count };
    });
  }

  onPriceRangeSelect(range: { start: number, end: number | null }) {
    this.selectedPriceRange = range;
    this.minValue = range.start;
    this.maxValue = range.end ?? this.highestValue;
    this.onPriceChange();
  }

  onPriceChange() {
    const ids = this.selectedSubcategories.length ? this.selectedSubcategories : this.subcategories.map(sc => sc.subcategoryId);
    this.filterProductsByPrice(this.minValue, this.maxValue, ids, this.brandSearch);
  }

  filterProductsByPrice(min: number, max: number, ids: number[], search: string) {
    this.productService.getUserProductsByFilters(min, max, ids, search).subscribe(result => {
      this.products = result;
      this.dataSource.data = result;
    });
  }

  applyFilter(event: Event) {
    this.brandSearch = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.filteredProducts = this.products.filter(p => p.productName?.toLowerCase().includes(this.brandSearch));
    this.dataSource.data = this.filteredProducts;
  }

  onSubcategoryChange(subId: number, event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) this.selectedSubcategories.push(subId);
    else this.selectedSubcategories = this.selectedSubcategories.filter(id => id !== subId);
    this.onPriceChange();
  }

  clearFilters() {
    this.selectedSubcategories = [];
    this.brandSearch = '';
    this.getSubCategoriesByCategory(this.activeCategoryId);
    this.getAllProductsByCategory(this.activeCategoryId);
  }

  toggleSection(section: string) {
    this.showSections[section] = !this.showSections[section];
  }

  goToProductDetails(id: number) {
    this.router.navigate(['product-details'], { queryParams: { productId: id } });
  }

  goToCheckout(productId: number): void {
    this.productService.getProductById(productId).subscribe(result => {
      this.product = result;
      const tax = this.product.price * 0.06625;
      const total = this.product.price + tax;
      const cartItem = { name: this.product.productName, sku: productId, price: this.product.price, tax: tax.toFixed(2), totalPrice: total.toFixed(2), quantity: 1 };
      localStorage.setItem('checkoutId', JSON.stringify(cartItem));
      this.router.navigate(['checkout-new'], { queryParams: { navigate: 'Home' } });
    });
  }

  async addToCart(productId: number) {
    const stored = await this.storageService.get('productids');
    const ids: number[] = stored ? JSON.parse(stored) : [];
    ids.push(productId);
    await this.storageService.set('productids', JSON.stringify(ids));
    this.storageService.updateCartCount();
    const ref = this.snackBar.open('Product added to cart Successfully!', 'View Cart', { duration: 5000, panelClass: ['snackbar-success'] });
    ref.onAction().subscribe(() => this.router.navigate(['cartlist']));
  }

  toggleWishlist(productId: number) {
    let stored = localStorage.getItem('wishlist');
    let ids: number[] = stored ? JSON.parse(stored) : [];
  
    ids = ids.filter((id: number) => id !== productId);
  
    if (!ids.includes(productId)) {
      ids.push(productId);
    }
  
    localStorage.setItem('wishlist', JSON.stringify(ids));
    this.updateWishlist();
    window.dispatchEvent(new Event('storage'));
  }
  

  updateWishlist() {
    const stored = localStorage.getItem('wishlist');
    this.wishlist = stored ? JSON.parse(stored) : [];
  }

  isInWishlist(productId: number): boolean {
    let stored = localStorage.getItem('wishlist');
    let ids: number[] = stored ? JSON.parse(stored) : [];
    return ids.includes(productId);
  }

  checkScreenSize() {
    this.isMobileView = window.innerWidth <= 518;
  }

  getImageSrc(product: any): string {
    return product.imageUrls?.[0] || 'assets/default-image.png';
  }

  @HostListener('window:scroll', [])
  onScroll(): void {
    const current = window.pageYOffset || document.documentElement.scrollTop;
    if (current > this.lastScrollTop && this.isMobileView) {
      this.sidebarVisible = false;
    } else if (current < this.lastScrollTop && this.isMobileView) {
      this.sidebarVisible = false;
    }
    this.lastScrollTop = current <= 0 ? 0 : current;
  }

  toggleHeart(productId: number, isHovered: boolean): void {
    this.hoveredProductId = isHovered ? productId : null;
  }

  toggleSidebar() {
    this.sidebarVisible = true;
  }
}
