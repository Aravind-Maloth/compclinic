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

  ngOnInit() {

    const storedProductIds = this.storageService.get('productids');
    if (storedProductIds) {
      const productIds: number[] = JSON.parse(storedProductIds);
      if (productIds.length > 0) {
        productIds.forEach((id) => {
          console.log("productId:"+id);
          this.productService.getProductById(id).subscribe((result) => {
            if (result) {
              console.log("quantity Map Value..."+this.quantityMap[id]);
              this.quantityMap[id] = (this.quantityMap[id] || 0) + 1;        
      }
    })
    })
  }
}

    this.loading = true;
    this.loadWishlist();
    this.updateWishlist();
    this.fetchTaxRate();
    window.addEventListener('storage', () => this.loadWishlist());
  }

  loadWishlist() {
    this.loading = true;
    this.products = [];

    const stored = this.storageService.get('wishlist');
    if (stored) {
      const wishlist: number[] = JSON.parse(stored); // Expecting [8, 9, 10]
      console.log("Stored Wishlist IDs:", wishlist);

      if (wishlist.length === 0) {
        console.log("Wishlist is empty.");
        this.loading = false;
      } else {
        let loaded = 0;
        wishlist.forEach((productId) => {
          this.productService.getUserProductById(productId).subscribe((result) => {
            if (result) {
              this.products.push(result);
            } else {
              console.warn(`Product with ID ${productId} not found.`);
            }
            loaded++;
            if (loaded === wishlist.length) {
              this.loading = false;
            }
          }, error => {
            console.error(`Error fetching product ID ${productId}:`, error);
            loaded++;
            if (loaded === wishlist.length) {
              this.loading = false;
            }
          });
        });
      }
    } else {
      console.log("No wishlist data found in localStorage.");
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
      return product || 'assets/default-image.png'; // Return the string URL or default image if empty
    }
    if (product.imageUrls && product.imageUrls.length > 0) {
      return product.imageUrls[0]; // Return the first image from the product
    }
    return 'assets/default-image.png'; // Return default image if no images available
  }

  setDefaultImage(event: Event) {
    (event.target as HTMLImageElement).src="./assets/imges/defaultimg.jpg";
  }
  removeFromWishList(productId: number) {
    this.products = this.products.filter((p) => p.productId !== productId);

    // Update local storage
    let storedProductIds = this.storageService.get('wishlist');
    let productIds: number[] = storedProductIds
      ? JSON.parse(storedProductIds)
      : [];
    productIds = productIds.filter((id) => id !== productId);
    this.storageService.set('wishlist', JSON.stringify(productIds));

    // Dispatch event to update wishlist icon color in home page
    window.dispatchEvent(new Event('storage'));
  }

  addToCart(stock: number, productId: number) {
    console.log("Adding to cart:", productId);
  
    const currentQty = this.quantityMap[productId] || 0;
  
    if (currentQty >= stock) {
      console.log("Quantity limit reached.");
      this.snackBar.open('Cannot add quantity to cart because it exceeds the stock count.', 'Dismiss', {
        duration: 4000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['snackbar-warning']
      });
      return; // Prevent adding to cart
    }
  
    // Get existing product IDs from storage
    let storedProductIds = this.storageService.get('productids');
    let productIds: number[] = storedProductIds ? JSON.parse(storedProductIds) : [];
  
    // ✅ Increment quantity safely
    this.quantityMap[productId] = currentQty + 1;
  
    // Add product ID to storage list (optional: prevent duplicate IDs if needed)
    productIds.push(productId);
  
    // Save back to storage
    this.storageService.set('productids', JSON.stringify(productIds));
    location.reload(); // Immediately reload the page

      // Show snackBar with "View Cart" action
  const snackBarRef = this.snackBar.open('Product added to cart Successfully !', 'View Cart', {
    duration: 5000,
    horizontalPosition: 'center',
    verticalPosition: 'top',
    panelClass: ['snackbar-success']
  });

  // Handle "View Cart" click
  snackBarRef.onAction().subscribe(() => {
    this.router.navigate(['cartlist']);
  });
  }

  isHovered = false;
  hoveredProductId: number = 0;

  toggleHeart(productId: number, isHovered: boolean) {
    this.hoveredProductId = isHovered ? productId : 0;
  }

  wishlist: number[] = [];

  updateWishlist() {
    let wishList = this.storageService.get('wishlist');
    this.wishlist = wishList ? JSON.parse(wishList) : [];
  }

  isInWishlist(productId: number): boolean {
    return this.wishlist.includes(productId);
  }

  toggleWishlist(productId: number) {
    let stored = this.storageService.get('wishlist');
    let productIds: number[] = stored ? JSON.parse(stored) : [];

    if (productIds.includes(productId)) {
      productIds = productIds.filter(id => id !== productId); // remove if exists
      this.snackBar.open('Product removed from wishlist!', 'Dismiss', {
        duration: 4000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['snackbar-warning']
      });
    } else {
      productIds.push(productId); // add if not exists
      const snackBarRef = this.snackBar.open('Product added to wishlist!', 'View Wishlist', {
        duration: 5000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['snackbar-success']
      });
    }

    this.storageService.set('wishlist', JSON.stringify(productIds));
    this.updateWishlist(); // Refresh list in view
    window.dispatchEvent(new Event('storage')); // Notify other components
  }

  // goToCheckout(event: Event): void {
  //   event.preventDefault();  // Prevent default action

  //   // Calculate total price
  //   const total = this.products.reduce((acc, p) => acc + p.price, 0);

  //   // Prepare cart items
  //   const cartItems = this.products.map(p => ({
  //     name: p.productName,
  //     sku: p.productId,
  //     price: p.price,
  //   }));

  //   const cartData = {
  //     items: cartItems,
  //     total: total,
  //     tax: 10,
  //     currency: 'USD'
  //   };

  //   // Save full cart for later use in checkout
  //   localStorage.setItem('checkoutCart', JSON.stringify(cartData));

  //   // Navigate to checkout page
  //   this.router.navigateByUrl('/checkout-new');
  // }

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
        const taxData = data?.[0]; // Get the first object from the array
          this.taxValue = taxData.value;
        }
      ,
      (err) => {
        console.log('error:', err);
      }
    );
  }
}
