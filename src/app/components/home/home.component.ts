import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { FooterComponent } from '../footer/footer.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { Router, RouterModule } from '@angular/router';
import { Product, ProductService } from '../../services/product.service';
import { Category, CategoryService } from '../../services/category.service';
import { StorageService } from '../../services/StorageService.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ViewportScroller } from '@angular/common';
import {
  trigger,
  transition,
  style,
  animate,
  query,
  stagger,
} from '@angular/animations';
import { error } from 'console';

@Component({
  selector: 'app-home',
  imports: [
    CommonModule,
    CarouselModule,
    MatIconModule,
    MatCardModule,
    FooterComponent,
    NavbarComponent,
    RouterModule,
    MatProgressSpinnerModule
],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  animations:[
    trigger('zoomIn', [
      transition(':enter', [
        style({ transform: 'scale(0.5)', opacity: 0 }),
        animate('500ms ease-out', style({ transform: 'scale(1)', opacity: 1 })),
      ]),
    ]),

  ]

})
export class HomeComponent implements OnInit {
  categories: Category[] = [];
  activeCategoryId: any;
  moreItem: boolean = false;
  isLoading: boolean = false;
  filteredProducts: any[] = [];
  products: any[] = [];
  product: any;
  wishlist: any = [];
  expandedCategories: { [categoryId: number]: boolean } = {};
  categoryProductMap: { category: Category, products: Product[] }[] = [];
  taxValue: any;
  hoveredProductId: number | null = null;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private router: Router,
    private storageService: StorageService,
    private snackBar: MatSnackBar,
    private viewportScroller: ViewportScroller,
  ) {}

  

  async ngOnInit(): Promise<void> {
    this.viewportScroller.scrollToPosition([0, 0]);
    await this.updateWishlist();
    window.addEventListener('storage', () => this.updateWishlist());
    this.fetchCategoriesAndProducts();
    this.fetchTaxRate();
  }

  fetchCategoriesAndProducts() {
    this.isLoading = true;
    this.categoryService.getUserActiveCategories().subscribe((categories) => {
      if (categories) {
        const requests = categories.map(category =>
          this.productService.getUserProductsByCategoryId(category.categoryId!).toPromise().then(products => ({
            category,
            products: products || []
          }))
        );
        Promise.all(requests).then(categoryProductArray => {
          this.categoryProductMap = categoryProductArray;
          this.isLoading = false;
        }).catch(error => {
          console.error("Error fetching category products", error);
          this.isLoading = false;
        });
      } else {
        this.isLoading = false;
      }
    });
  }

  async toggleWishlist(productId: number) {
    const stored = await this.storageService.get('wishlist');
    let productIds: number[] = stored ? JSON.parse(stored) : [];

    if (productIds.includes(productId)) {
      productIds = productIds.filter(id => id !== productId);
      this.snackBar.open('Product removed from wishlist!', 'Dismiss', {
        duration: 4000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['snackbar-warning']
      });
    } else {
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
    }

    await this.storageService.set('wishlist', JSON.stringify(productIds));
    await this.updateWishlist();
    window.dispatchEvent(new Event('storage'));
  }

  async updateWishlist() {
    const stored = await this.storageService.get('wishlist');
    this.wishlist = stored ? JSON.parse(stored) : [];
  }

  isInWishlist(productId: number): boolean {
    return this.wishlist.includes(productId);
  }

  setDefaultImage(event: Event) {
    (event.target as HTMLImageElement).src = "./assets/imges/defaultimg.jpg";
  }

  setActiveCategory(categoryId: number) {
    this.activeCategoryId = categoryId;
    this.productService.getProductsByCategoryId(categoryId).subscribe((result) => {
      this.products = result || [];
      this.moreItem = false;
    });
  }

  loadMoreProducts() {
    this.products = this.filteredProducts;
    this.moreItem = false;
  }

  goToProductPage(categoryId: number | undefined) {
    if (categoryId !== undefined) {
      this.router.navigate(['product-list'], {
        queryParams: { categoryId: categoryId }
      });
    }
  }

  goToProductDetails(productid: number) {
    if (productid !== undefined) {
      this.router.navigate(['product-details'], {
        queryParams: { productId: productid }
      });
    }
  }

  async buyNowCart(productId: number) {
    const cartStored = await this.storageService.get('productids');
    let productIds: number[] = cartStored ? JSON.parse(cartStored) : [];

    productIds.push(productId);
    await this.storageService.set('productids', JSON.stringify(productIds));
    this.router.navigate(['cartlist']);
  }

  async addToCart(productId: number) {
    const storedProductIds = await this.storageService.get('productids');
    let productIds: number[] = storedProductIds ? JSON.parse(storedProductIds) : [];

    productIds.push(productId);
    await this.storageService.set('productids', JSON.stringify(productIds));
    this.storageService.updateCartCount();

    const snackBarRef = this.snackBar.open('Product added to cart Successfully!', 'View Cart', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['snackbar-success']
    });

    snackBarRef.onAction().subscribe(() => {
      this.router.navigate(['cartlist']);
    });
  }

  getImageSrc(product: Product | string): string {
    if (typeof product === 'string') return product || 'assets/default-image.png';
    if (product.imageUrls?.length) return product.imageUrls[0];
    return 'assets/default-image.png';
  }

  getDisplayProducts(item: any): any[] {
    const categoryId = item.category.categoryId;
    const isExpanded = this.expandedCategories[categoryId];
    return isExpanded ? item.products : item.products.slice(0, 8);
  }

  shouldShowMore(item: any): boolean {
    return item.products.length > 8;
  }

  scrollToCategory(categoryId?: number): void {
    if (!categoryId) return;
    const element = document.getElementById(`category-${categoryId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  goToCheckout(productId: number): void {
    this.productService.getUserProductById(productId).subscribe((result) => {
      this.product = result;
      const taxRate = this.taxValue / 100;
      const taxValue = this.product.price * taxRate;
      const totalPriceValue = this.product.price * (1 + taxRate);

      const cartItem = {
        name: this.product.productName,
        sku: this.product.productId,
        price: this.product.price,
        tax: taxValue.toFixed(2),
        totalPrice: totalPriceValue.toFixed(2),
        quantity: 1
      };

      localStorage.setItem('checkoutId', JSON.stringify(cartItem));
      this.router.navigate(['checkout-new'], {
        queryParams: { navigate: 'Home' }
      });
    });
  }

  fetchTaxRate() {
    this.productService.getUserTaxInfo().subscribe(
      (data) => {
        const taxData = data?.[0];
        this.taxValue = taxData.value;
      },
      (err) => {
        console.log('error:', err);
      }
    );
  }

  toggleHeart(productId: number, isHovered: boolean): void {
    this.hoveredProductId = isHovered ? productId : null;
  }
}
