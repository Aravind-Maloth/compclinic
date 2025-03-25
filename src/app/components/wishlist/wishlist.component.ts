import { Component, OnInit } from '@angular/core';
import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { Product, ProductService } from '../../services/product.service';
import { StorageService } from '../../services/StorageService.service';
import { CommonModule } from '@angular/common';
import { CategoryService } from '../../services/category.service';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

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
    private router: Router,
    private storageService: StorageService
  ) {}
  products: Product[] = [];

  ngOnInit() {
    this.loadWishlist();
    window.addEventListener('storage', () => this.loadWishlist());
  }

  loadWishlist() {
    this.products = []; // Clear existing list
    const storedProductIds = this.storageService.get('wishlist');
    if (storedProductIds) {
      const productIds: number[] = JSON.parse(storedProductIds);
      productIds.forEach((id) => {
        this.loadProductById(id);
      });
    }
  }

  loadProductById(prodId: number) {
    this.productService.getProductById(prodId).subscribe((result) => {
      if (result) {
        this.products.push(result);
      }
    });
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

  addToCart(productid: number) {
    console.log('Adding to cart: ' + productid);

    // Retrieve existing cart data
    let cartProducts = this.storageService.get('productids');

    // Parse it or create a new array if null
    let productIds: number[] = cartProducts ? JSON.parse(cartProducts) : [];

    // Add the new product to the array
    productIds.push(productid);

    // Save the updated array back to local storage
    this.storageService.set('productids', JSON.stringify(productIds));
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

  addToWishList(productid: number) {
    let wishList = this.storageService.get('wishlist');
    let productIds: number[] = wishList ? JSON.parse(wishList) : [];
    if (!productIds.includes(productid)) {
      productIds.push(productid);
      this.storageService.set('wishlist', JSON.stringify(productIds));
    }
    // this.storageService.set('productids', JSON.stringify(productIds));
    window.dispatchEvent(new Event('storage'));
  }

  buyNowCart(productid: number) {
    console.log('Ffrom home ' + productid);

    // Retrieve existing cart data
    let cartProducts = this.storageService.get('productids');

    // Parse it or create a new array if null
    let productIds: number[] = cartProducts ? JSON.parse(cartProducts) : [];

    // Add the new product to the array
    productIds.push(productid);

    // Save the updated array back to local storage
    this.storageService.set('productids', JSON.stringify(productIds));

    // Navigate to cart page
    this.router.navigate(['cartlist']);
  }
}
