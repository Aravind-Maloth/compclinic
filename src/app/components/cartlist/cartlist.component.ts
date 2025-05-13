import { Component, OnInit } from '@angular/core';
import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { Product, ProductService } from '../../services/product.service';
import { StorageService } from '../../services/StorageService.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import * as localForage from 'localforage';


@Component({
  selector: 'app-cartlist',
  standalone: true,
  imports: [NavbarComponent, FooterComponent, CommonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './cartlist.component.html',
  styleUrl: './cartlist.component.css',
})
export class CartlistComponent implements OnInit {
  products: Product[] = [];
  productId: number = 0;
  qantityCount: number = 0;
  quantityMap: { [productId: number]: number } = {};
  totalPrice: number = 1;
  productPrice: number = 1;
  type:string ='';
  tax: number = 0;
  
  incPrice: number = 1;
  isLoading: boolean = true; // Added loader flag

  constructor(
    private productService: ProductService,
    // private router: Router,
    public router: Router,
    private snackBar: MatSnackBar,
    private storageService: StorageService
  ) {}

  async ngOnInit(): Promise<void> {
  const storedProductIds = await this.storageService.get('productids');

  if (storedProductIds) {
    const productIds: number[] = JSON.parse(storedProductIds);

    if (productIds.length > 0) {
      let loadedCount = 0;

      for (const id of productIds) {
        this.productService.getUserProductById(id).subscribe(
          async (result) => {
            if (result) {
              const exists = this.products.find(p => p.productId === id);
              if (!exists) {
                this.products.push(result);
              }
              this.quantityMap[id] = (this.quantityMap[id] || 0) + 1;
              this.type = 'add';
              this.calculateTotalPrice(this.type);
            }

            loadedCount++;
            if (loadedCount === productIds.length) {
              this.isLoading = false;
              await this.saveFullCart(); // ✅ Save only after all products are loaded
            }
          },
          () => {
            loadedCount++;
            if (loadedCount === productIds.length) {
              this.isLoading = false;
            }
          }
        );
      }
    } else {
      this.isLoading = false;
    }
  } else {
    this.isLoading = false;
  }

  this.fetchTaxRate();
}


  async productIncrement(stock: number, productId: number) {
    
    if (this.quantityMap[productId] === stock) {
      
      this.snackBar.open('Cannot add quantity to cart because it exceeds the stock count.', 'Dismiss', {
        duration: 4000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['snackbar-warning']
      });
      return; 
    }
  
   
    const stored = await this.storageService.get('productids');
    const productIds: number[] = stored ? JSON.parse(stored) : [];
  
    productIds.push(productId);
    await this.storageService.set('productids', JSON.stringify(productIds));
    this.storageService.updateCartCount();
  
    this.quantityMap[productId] = (this.quantityMap[productId] || 0) + 1;
    this.type = 'add';
  
    this.calculateTotalPrice(this.type);
  await this.saveFullCart();
   
  }
  
  calculateTotalPrice(type:String) {
    console.log("type:"+this.type);
    this.totalPrice = this.products.reduce((sum, p) => sum + (p.price * (this.quantityMap[p.productId] || 1)), 0);
    if(type !== '' && type==='add'){
      console.log("if");
    console.log("this.tax:"+this.tax);
    } else if(type !== '' && type==='sub'){
      console.log("else");
      console.log("this.tax:"+this.tax);
      }
  }

   async productDecrement(productId: number) {
    if (this.quantityMap[productId] && this.quantityMap[productId] > 1) {
      this.quantityMap[productId]--;

      const stored = await this.storageService.get('productids');
      const productIds: number[] = stored ? JSON.parse(stored) : [];

      const index = productIds.indexOf(productId);
      if (index !== -1) {
        productIds.splice(index, 1); // Remove one occurrence
      }

      await this.storageService.set('productids', JSON.stringify(productIds));
      this.storageService.updateCartCount();
    } else {
      await this.deleteFromCart(productId); // If quantity is 1, remove entirely
    }
    this.type = 'sub';
    this.calculateTotalPrice(this.type);
    await this.saveFullCart();
  }

  async deleteFromCart(productId: number) {
    this.products = this.products.filter(p => p.productId !== productId);
    delete this.quantityMap[productId];

     const stored = await this.storageService.get('productids');
      let productIds: number[] = stored ? JSON.parse(stored) : [];
    productIds = productIds.filter(id => id !== productId);
     await this.storageService.set('productids', JSON.stringify(productIds));

    this.calculateTotalPrice("deleteFromCart");
    await this.saveFullCart();
  }

  getImageSrc(product: Product | string | null): string {
    if (typeof product === 'string') {
      return product || 'assets/default-image.png';
    }

    // If product.imageUrls exists and has at least one item, return the first
    if (product?.imageUrls?.length) {
      return product.imageUrls[0];
    }

    // If productImage is available and not a URL, assume it's base64
    if (product?.productImage) {
      return product.productImage.startsWith('http')
        ? product.productImage
        : `data:image/png;base64,${product.productImage}`;
    }

    return 'assets/default-image.png';
  }

  setDefaultImage(event: Event) {
    (event.target as HTMLImageElement).src="./assets/imges/defaultimg.jpg";
  }



  async saveFullCart(): Promise<void> {
    const cartItems = this.products.map(p => ({
      name: p.productName,
      sku: p.productId,
      price: p.price,
      quantity: this.quantityMap[p.productId] || 1
    }));

    const cartData = {
      items: cartItems,
      total: this.totalPrice,
      tax: this.tax,
      currency: 'USD'
    };

    localStorage.setItem('checkoutCart', JSON.stringify(cartData));
    await localForage.setItem('checkoutCart', JSON.stringify(cartData));
  }

 async goToCheckout(event: Event): Promise<void> {
    event.preventDefault();  // Prevent any default action like a form submission
 await this.saveFullCart();
     // Prepare full cart data
  const cartItems = this.products.map(p => ({
    name: p.productName,
    sku: p.productId,
    price: p.price,
    quantity: this.quantityMap[p.productId] || 1
  }));

  // const total = this.totalPrice;

  const cartData = {
    items: cartItems,
    total: this.totalPrice,
    tax: this.tax,
    currency: 'USD'
  };

  // Save full cart for later use in checkout
  localStorage.setItem('checkoutCart', JSON.stringify(cartData));
  await localForage.setItem('checkoutCart', JSON.stringify(cartData));

    // Using navigateByUrl to directly navigate to the checkout page
    this.router.navigate(['checkout-new'], {
      queryParams: { navigate: 'cartList' }
    });
  }

  fetchTaxRate() {
    this.productService.getUserTaxInfo().subscribe(
      (data) => {
        console.log("Data:", data);
        const taxData = data?.[0]; // Get the first object from the array        
          this.tax = taxData.value;
        },
      (err) => {
        console.log('error:', err);
      }
    );
  }

  goToProductDetails(productid:number){
    if (productid !== undefined) {
      this.router.navigate(['product-details'], {
        queryParams: { productId: productid }
      });
    }
  }
}
