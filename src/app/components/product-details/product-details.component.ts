import { Component, OnInit } from '@angular/core';
import { Product, ProductService } from '../../services/product.service';
import { StorageService } from '../../services/StorageService.service';
import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';


@Component({
  selector: 'app-product-details',
  imports: [
    NavbarComponent,
    FooterComponent,
    CommonModule,
    MatIconModule,
    MatCardModule,
    MatTableModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css',
})
export class ProductDetailsComponent implements OnInit {
  product: Product | null = null;
  productid: number = 0;
  processorData: any;
  similarProducts: Product[] = [];
  isLoading: boolean = false;
  activeCategoryId: any;
  products: Product[] = [];
  moreItem: boolean = false;
  visibleCards = 4;
  startIndex = 0;
  selectedImageUrl: string | null = null;
  isHovered = false;
  hoveredProductId: number | null = null;
  wishlist: any = [];

  constructor(
    private productService: ProductService,
    private storageService: StorageService,
    private router: Router,
    private snackBar: MatSnackBar,
    private route: ActivatedRoute,
  ) {}

  async ngOnInit(): Promise<void> {
    this.route.queryParams.subscribe(params => {
      this.productid = +params['productId'];
      this.getProductDetailsById(this.productid);
    });

    await this.updateWishlist();
    window.addEventListener('storage', () => this.updateWishlist());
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

  isInWishlist(productId: number | undefined): boolean {
    if (typeof productId !== 'number') return false;
    return this.wishlist.includes(productId);
  }

  async buyNowCart(productid: number) {
    const cartProducts = await this.storageService.get('productids');
    let productIds: number[] = cartProducts ? JSON.parse(cartProducts) : [];

    productIds.push(productid);
    await this.storageService.set('productids', JSON.stringify(productIds));
    this.router.navigate(['cartlist']);
  }

  async addToCart(productId: number) {
    const storedProductIds = await this.storageService.get('productids');
    let productIds: number[] = storedProductIds ? JSON.parse(storedProductIds) : [];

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

  getProductDetailsById(productsId: number) {
    this.isLoading = true;
    this.productService.getUserProductById(productsId).subscribe((result) => {
      this.product = result ?? null;
      if (this.product?.productId) {
        this.productService.getUserSimilarProducts(this.product.productId).subscribe(
          (data) => {
            this.products = data;
            this.isLoading = false;
          },
          (error) => {
            console.error('Error fetching products', error);
            this.isLoading = false;
          }
        );
        this.selectedImageUrl = this.product.imageUrls?.[0] ?? null;
      }
    });

    this.storageService.remove('productid');
  }

  setActiveCategory(categoryid: number) {
    this.activeCategoryId = categoryid;
    this.productService.getProductsByCategoryId(categoryid).subscribe((result) => {
      this.products = result || [];
      this.moreItem = this.products.length > 8;
    });
  }

  getProductBySubcategoryId(subcategoryId: number | undefined) {
    this.productService.getActiveProductBySubCategoryId(subcategoryId).subscribe((result) => {
      this.products = result
        ? result.filter(p => p.productId !== this.product?.productId)
        : [];
      this.selectedImageUrl = this.product?.imageUrls?.[0] ?? null;
    });
    this.storageService.remove('productid');
  }

  goToProductDetails(productid: number) {
    if (productid !== undefined) {
      this.router.navigate(['product-details'], {
        queryParams: { productId: productid }
      });
    }
  }

  goToProductPage() {
    if (this.activeCategoryId) {
      this.storageService.set('activeCategoryId', this.activeCategoryId.toString());
      this.router.navigate(['product-list']);
    }
  }

  setDefaultImage(event: Event) {
    (event.target as HTMLImageElement).src = "./assets/imges/defaultimg.jpg";
  }

  getImageSrc(image: string | null | undefined): string {
    if (!image) return 'assets/default-image.png';
    return image.startsWith('http') ? image : `data:image/png;base64,${image}`;
  }

  onThumbnailClick(url: string) {
    this.selectedImageUrl = url;
  }

  get translateX() {
    return -this.startIndex * (100 / this.visibleCards);
  }

  prevSlide() {
    if (this.startIndex > 0) this.startIndex--;
  }

  nextSlide() {
    if (this.startIndex + this.visibleCards < this.products.length) this.startIndex++;
  }

  goToCheckout(productId: number): void {
    this.productService.getProductById(productId).subscribe((result) => {
      this.product = result;
      const taxRate = 0.06625;
      const taxValue = this.product.price * taxRate;
      const totalPriceValue = this.product.price * (1.06625);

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

  toggleHeart(productId: number, isHovered: boolean): void {
    this.hoveredProductId = isHovered ? productId : null;
  }
}
