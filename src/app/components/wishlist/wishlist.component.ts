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
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-wishlist',
  imports: [NavbarComponent, FooterComponent, CommonModule, MatIconModule],
  templateUrl: './wishlist.component.html',
  styleUrl: './wishlist.component.css',
})
export class WishlistComponent implements OnInit {
  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private storageService: StorageService,
       private snackBar: MatSnackBar,
       protected router: Router
  ) {}
  products: Product[] = [];
  loading: boolean = true;
  
  product: any;
  quantityMap: { [productId: number]: number } = {};
  taxValue:any;

 async ngOnInit(): Promise<void> {
  this.loading = true;

  try {
    const storedProductIds = await this.storageService.get('productids');

    if (storedProductIds) {
      const productIds: number[] = JSON.parse(storedProductIds);

      if (productIds.length > 0) {
        for (const id of productIds) {

          try {
            const result = await firstValueFrom(this.productService.getProductById(id));
            if (result) {
              this.quantityMap[id] = (this.quantityMap[id] || 0) + 1;
            }
          } catch (productError) {
            console.error(`Error fetching product ${id}:`, productError);
          }
        }
      }
    }

    this.loadWishlist();
    this.updateWishlist();
    this.fetchTaxRate();
    window.addEventListener('storage', () => this.loadWishlist());

  } catch (error) {
    console.error('Error during ngOnInit:', error);
  } finally {
    this.loading = false;
  }
}
async loadWishlist(): Promise<void> {
  this.loading = true;
  this.products = [];

  try {
    const stored = await this.storageService.get('wishlist');

    if (stored) {
      const wishlist: number[] = JSON.parse(stored);

      if (wishlist.length === 0) {
        this.loading = false;
        return;
      }

      const productPromises = wishlist.map(async (productId) => {
        try {
          const result = await firstValueFrom(this.productService.getUserProductById(productId));
          if (result) {
            this.products.push(result);
          } else {
            console.warn(`Product with ID ${productId} not found.`);
          }
        } catch (error) {
          console.error(`Error fetching product ID ${productId}:`, error);
        }
      });

      await Promise.all(productPromises);
    } else {
    }
  } catch (error) {
    console.error("Error loading wishlist:", error);
  } finally {
    this.loading = false;
  }
}

  loadProductById(prodId: number) {
    this.productService.getUserProductById(prodId).subscribe((result) => {
      if (result) {
        this.products.push(result);
      }
    });
  }

  getImageSrc(product: Product | string): string {
    if (typeof product === 'string') {
      return product || 'assets/default-image.png'; 
    }
    if (product.imageUrls && product.imageUrls.length > 0) {
      return product.imageUrls[0]; 
    }
    return 'assets/default-image.png'; 
  }

  setDefaultImage(event: Event) {
    (event.target as HTMLImageElement).src="./assets/imges/defaultimg.jpg";
  }
 async removeFromWishList(productId: number): Promise<void> {
  this.products = this.products.filter((p) => p.productId !== productId);

  const storedProductIds = await this.storageService.get('wishlist');
  let productIds: number[] = storedProductIds
    ? JSON.parse(storedProductIds)
    : [];

  productIds = productIds.filter((id) => id !== productId);

  await this.storageService.set('wishlist', JSON.stringify(productIds));

  window.dispatchEvent(new Event('storage'));
}


  async addToCart(stock: number, productId: number): Promise<void> {

  const currentQty = this.quantityMap[productId] || 0;

  if (currentQty >= stock) {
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
    const storedProductIds = await this.storageService.get('productids');
    let productIds: number[] = storedProductIds ? JSON.parse(storedProductIds) : [];

    this.quantityMap[productId] = currentQty + 1;

    productIds.push(productId);

    await this.storageService.set('productids', JSON.stringify(productIds));

    location.reload();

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
    console.error("Error adding to cart:", error);
    this.snackBar.open('Something went wrong while adding to cart.', 'Dismiss', {
      duration: 4000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['snackbar-error']
    });
  }
}


  isHovered = false;
  hoveredProductId: number = 0;

  toggleHeart(productId: number, isHovered: boolean) {
    this.hoveredProductId = isHovered ? productId : 0;
  }

  wishlist: number[] = [];

  async updateWishlist() {
    const wishList = await this.storageService.get('wishlist');
    this.wishlist = wishList ? JSON.parse(wishList) : [];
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
      const snackBarRef = this.snackBar.open('Product added to wishlist!', 'View Wishlist', {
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


  goToCheckout(productId: number): void {
    this.productService.getUserProductById(productId).subscribe((result) => {
      
      this.product = result;  
     
      const taxRate = this.taxValue/100;
      const taxValue = this.product.price * taxRate;
      const totalPriceValue =this.product.price * (1 + taxRate);
      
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

  goToProductDetails(productid:number){
    if (productid !== undefined) {
      this.router.navigate(['product-details'], {
        queryParams: { productId: productid }
      });
    }
  }

  fetchTaxRate() {
    this.productService.getUserTaxInfo().subscribe(
      (data) => {
        const taxData = data?.[0];
          this.taxValue = taxData.value;
        }
      ,
      (err) => {
      }
    );
  }
}
