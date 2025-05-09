import { Component, OnInit } from '@angular/core';
import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { Product, ProductService } from '../../services/product.service';
import { StorageService } from '../../services/StorageService.service';
import { CommonModule } from '@angular/common';
import { CategoryService } from '../../services/category.service';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-wishlist',
  imports: [NavbarComponent, FooterComponent, CommonModule, MatIconModule],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css',
})
export class WishlistComponent implements OnInit {
  products: Product[] = [];
  wishlist: number[] = [];
  loading: boolean = true;
  product: any;
  taxValue: any;
  isHovered = false;
  hoveredProductId: number = 0;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private storageService: StorageService,
    private snackBar: MatSnackBar,
    protected router: Router
  ) {}

  async ngOnInit() {
    this.loading = true;
    await this.loadWishlist();
    await this.updateWishlist();
    this.fetchTaxRate();
    window.addEventListener('storage', () => this.loadWishlist());
  }

  async loadWishlist() {
    this.loading = true;
    this.products = [];

    const stored = await this.storageService.get('wishlist');
    const wishlist: number[] = stored ? JSON.parse(stored) : [];

    if (wishlist.length === 0) {
      this.loading = false;
      return;
    }

    let loaded = 0;
    for (const productId of wishlist) {
      this.productService.getUserProductById(productId).subscribe({
        next: (result) => {
          if (result) this.products.push(result);
          loaded++;
          if (loaded === wishlist.length) this.loading = false;
        },
        error: () => {
          loaded++;
          if (loaded === wishlist.length) this.loading = false;
        }
      });
    }
  }

  getImageSrc(product: Product | string): string {
    if (typeof product === 'string') return product || 'assets/default-image.png';
    if (product.imageUrls?.length) return product.imageUrls[0];
    return 'assets/default-image.png';
  }

  setDefaultImage(event: Event) {
    (event.target as HTMLImageElement).src = './assets/imges/defaultimg.jpg';
  }

  async removeFromWishList(productId: number) {
    this.products = this.products.filter((p) => p.productId !== productId);

    const stored = await this.storageService.get('wishlist');
    let productIds: number[] = stored ? JSON.parse(stored) : [];

    productIds = productIds.filter((id) => id !== productId);
    await this.storageService.set('wishlist', JSON.stringify(productIds));

    window.dispatchEvent(new Event('storage'));
    await this.updateWishlist();
  }

  async addToCart(productId: number) {
    const stored = await this.storageService.get('productids');
    let productIds: number[] = stored ? JSON.parse(stored) : [];

    productIds.push(productId);
    await this.storageService.set('productids', JSON.stringify(productIds));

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

  toggleHeart(productId: number, isHovered: boolean) {
    this.hoveredProductId = isHovered ? productId : 0;
  }

  isInWishlist(productId: number): boolean {
    return this.wishlist.includes(productId);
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
      this.snackBar.open('Product added to wishlist!', 'View Wishlist', {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['snackbar-success']
      });
    }

    await this.storageService.set('wishlist', JSON.stringify(productIds));
    await this.updateWishlist();
    window.dispatchEvent(new Event('storage'));
  }

  async updateWishlist() {
    const wishList = await this.storageService.get('wishlist');
    this.wishlist = wishList ? JSON.parse(wishList) : [];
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

  goToProductDetails(productId: number) {
    this.router.navigate(['product-details'], {
      queryParams: { productId }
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
}
