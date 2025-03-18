import { Component, OnInit } from '@angular/core';
import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { Product, ProductService } from '../../services/product.service';
import { StorageService } from '../../services/StorageService.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cartlist',
  imports: [NavbarComponent, FooterComponent, CommonModule],
  templateUrl: './cartlist.component.html',
  styleUrl: './cartlist.component.css',
})
export class CartlistComponent implements OnInit {
  products: Product[] = [];
  productId: number = 0;
  qantityCount: number = 0;
  quantityMap: { [productId: number]: number } = {}; // Stores quantity per product
  totalPrice: number = 1;
  productPrice: number = 1;
  tax: number = 19;
  shipping: number = 29;
  incPrice: number = 1;

  constructor(
    private productService: ProductService,
    private router: Router,
    private storageService: StorageService
  ) {}

  ngOnInit(): void {
    const storedProductIds = this.storageService.get('productids');

    if (storedProductIds) {
      const productIds: number[] = JSON.parse(storedProductIds);

      if (productIds.length > 0) {
        productIds.forEach((id) => {
          this.loadProductsIntoCart(id);
          this.quantityMap[id] = (this.quantityMap[id] || 0) + 1; // Initialize quantity
        });
      }
    }
  }

  loadProductsIntoCart(prodId: number) {
    this.productService.getProductById(prodId).subscribe((result) => {
      if (result) {
        let existingProduct = this.products.find(p => p.productId === prodId);

        if (!existingProduct) {
          this.products.push(result); // Add product only if it doesn't exist
        }

        this.quantityMap[prodId] = (this.quantityMap[prodId] || 0) + 1; // Increase quantity
        this.calculateTotalPrice();
      }
    });
  }

  productIncrement(productId: number) {
    this.quantityMap[productId] = (this.quantityMap[productId] || 0) + 1;
    this.calculateTotalPrice();
  }

  calculateTotalPrice() {
    this.totalPrice = this.products.reduce((sum, p) => sum + (p.price * (this.quantityMap[p.productId] || 1)), 0);
  }

  productDecrement(productId: number) {
    if (this.quantityMap[productId] && this.quantityMap[productId] > 1) {
      this.quantityMap[productId]--;
    } else {
      this.deleteFromCart(productId);
    }
    this.calculateTotalPrice();
  }

  deleteFromCart(productId: number) {
    this.products = this.products.filter(p => p.productId !== productId);
    delete this.quantityMap[productId];

    // Update local storage
    let storedProductIds = this.storageService.get('productids');
    let productIds: number[] = storedProductIds ? JSON.parse(storedProductIds) : [];
    productIds = productIds.filter(id => id !== productId);
    this.storageService.set('productids', JSON.stringify(productIds));

    this.calculateTotalPrice();
  }

  getImageSrc(image: string | null): string {
    if (!image) {
      return 'assets/default-image.png'; // ✅ Fallback image
    }
    if (image.startsWith('http')) {
      return image; // ✅ If it's already a URL, return as is.
    }
    return `data:image/png;base64,${image}`; // ✅ Convert Base64 to image source
  }
}
