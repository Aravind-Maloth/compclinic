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
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';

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
})
export class HomeComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  activeCategoryId: number = 0;
  moreItem: boolean = false;
  wishlist: number[] = [];
  hoveredProductId: number=0;
  isLoading: boolean = false;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private router: Router,
    private storageService: StorageService
  ) {}

  ngOnInit(): void {
    this.getAllProductDetails();
    this.updateWishlist();
    window.addEventListener('storage', () => this.updateWishlist()); // Listen for updates
    // this.getAllCategories();
  }

  getAllProductDetails() {
    this.isLoading = true; // Show loader before fetching products

    this.productService.getActiveProducts().subscribe(
      (result) => {
        if (result) {
          result.length > 8 ? (this.moreItem = true) : (this.moreItem = false);
          this.products = result.slice(0, 8);
        } else {
          this.products = [];
          this.moreItem = false;
        }
        this.isLoading = false; // Hide loader after fetching
      },
      (error) => {
        console.error("Error fetching products:", error);
        this.isLoading = false; // Hide loader on error
      }
    );
  }


  getAllCategories() {
    this.categoryService.getActiveCategories().subscribe((result) => {
      if (result) {
        this.categories = result;
        console.log(this.categories);
      } else {
        this.categories = [];
      }
    });
  }

  isHovered = false;

  toggleHeart(productId: number, isHovered: boolean) {
    this.hoveredProductId = isHovered ? productId : 0;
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

  setActiveCategory(categoryid: number) {

    this.activeCategoryId = categoryid;
    this.productService
      .getProductsByCategoryId(categoryid)
      .subscribe((result) => {
        if (result) {
          result.length > 8 ? (this.moreItem = true) : (this.moreItem = false);
          this.products = result;
          console.log(this.products);
        } else {
          this.products = [];
          this.moreItem = false;
        }
      });
  }

  goToProductPage() {
    // Navigate to a new page, passing the product data or category ID to the next page
    this.storageService.set('activeCategoryId', this.activeCategoryId.toString());
    this.router.navigate(['product-list']);
  }

  goToProductDetails(productid:number){
    this.storageService.set('productid',productid.toString());
    this.router.navigate(['product-details']);
  }

  buyNowCart(productid:number){
    console.log("Ffrom home "+productid);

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

  addToCart(productid: number) {
    console.log("Adding to cart: " + productid);

    // Retrieve existing cart data
    let cartProducts = this.storageService.get('productids');

    // Parse it or create a new array if null
    let productIds: number[] = cartProducts ? JSON.parse(cartProducts) : [];

    // Add the new product to the array
    productIds.push(productid);

    // Save the updated array back to local storage
    this.storageService.set('productids', JSON.stringify(productIds));
}

  addToWishList(productid:number){
    let wishList = this.storageService.get('wishlist');
    let productIds:number[] = wishList?JSON.parse(wishList):[];
    if (!productIds.includes(productid)) {
      productIds.push(productid);
      this.storageService.set('wishlist', JSON.stringify(productIds));
    }
    // this.storageService.set('productids', JSON.stringify(productIds));
    window.dispatchEvent(new Event('storage'));
  }

  updateWishlist() {
    let wishList = this.storageService.get('wishlist');
    this.wishlist = wishList ? JSON.parse(wishList) : [];
  }

  isInWishlist(productId: number): boolean {
    return this.wishlist.includes(productId);
  }

}
