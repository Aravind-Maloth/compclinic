import { Component, OnInit } from '@angular/core';
import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { Product, ProductService } from '../../services/product.service';
import { StorageService } from '../../services/StorageService.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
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
  quantityMap: { [productId: number]: number } = {};
  totalPrice: number = 1;
  tax: number = 0;
  type: string = '';
  isLoading: boolean = true;

  constructor(
    private productService: ProductService,
    public router: Router,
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
            (result) => {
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
              if (loadedCount === productIds.length) this.isLoading = false;
            },
            () => {
              loadedCount++;
              if (loadedCount === productIds.length) this.isLoading = false;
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
      alert("Cannot add quantity to cart because it exceeds the stock count.");
      return;
    }

    const stored = await this.storageService.get('productids');
    const productIds: number[] = stored ? JSON.parse(stored) : [];

    productIds.push(productId);
    await this.storageService.set('productids', JSON.stringify(productIds));

    this.quantityMap[productId] = (this.quantityMap[productId] || 0) + 1;
    this.type = 'add';
    this.calculateTotalPrice(this.type);
    this.storageService.updateCartCount();
  }

  async productDecrement(productId: number) {
    if (this.quantityMap[productId] && this.quantityMap[productId] > 1) {
      this.quantityMap[productId]--;

      const stored = await this.storageService.get('productids');
      const productIds: number[] = stored ? JSON.parse(stored) : [];
      const index = productIds.indexOf(productId);
      if (index !== -1) productIds.splice(index, 1);

      await this.storageService.set('productids', JSON.stringify(productIds));
      this.storageService.updateCartCount();
    } else {
      await this.deleteFromCart(productId);
    }

    this.type = 'sub';
    this.calculateTotalPrice(this.type);
  }

  async deleteFromCart(productId: number) {
    this.products = this.products.filter(p => p.productId !== productId);
    delete this.quantityMap[productId];

    const stored = await this.storageService.get('productids');
    let productIds: number[] = stored ? JSON.parse(stored) : [];

    productIds = productIds.filter(id => id !== productId);
    await this.storageService.set('productids', JSON.stringify(productIds));

    this.calculateTotalPrice("deleteFromCart");
  }

  calculateTotalPrice(type: String) {
    this.totalPrice = this.products.reduce((sum, p) => sum + (p.price * (this.quantityMap[p.productId] || 1)), 0);
  }

  async goToCheckout(event: Event): Promise<void> {
    event.preventDefault();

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

    this.router.navigate(['checkout-new'], {
      queryParams: { navigate: 'cartList' }
    });
  }

  fetchTaxRate() {
    this.productService.getUserTaxInfo().subscribe(
      (data) => {
        const taxData = data?.[0];
        this.tax = taxData.value;
      },
      (err) => {
        console.error('Tax fetch error:', err);
      }
    );
  }

  goToProductDetails(productid: number) {
    if (productid !== undefined) {
      this.router.navigate(['product-details'], {
        queryParams: { productId: productid }
      });
    }
  }

  setDefaultImage(event: Event) {
    (event.target as HTMLImageElement).src = "./assets/imges/defaultimg.jpg";
  }

  getImageSrc(product: Product | string | null): string {
    if (typeof product === 'string') return product || 'assets/default-image.png';

    if (product?.imageUrls?.length) return product.imageUrls[0];

    if (product?.productImage) {
      return product.productImage.startsWith('http')
        ? product.productImage
        : `data:image/png;base64,${product.productImage}`;
    }

    return 'assets/default-image.png';
  }
}
