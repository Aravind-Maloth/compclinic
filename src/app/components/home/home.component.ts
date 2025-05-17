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
import { firstValueFrom } from 'rxjs';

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
  hoveredProductId: number | null = null;
  products: any[] = [];
  product: any;

  wishlist: any = [];
  expandedCategories: { [categoryId: number]: boolean } = {};
  categoryProductMap: { category: Category, products: Product[] }[] = [];
  taxValue:any;
  quantityMap: { [productId: number]: number } = {};
  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private router: Router,
    private storageService: StorageService,
    private snackBar: MatSnackBar,
    private viewportScroller: ViewportScroller,
  ) {}

  
 async ngOnInit(): Promise<void> {
  const storedProductIds = await this.storageService.get('productids'); // Await if storageService.get() is async
  if (storedProductIds) {
    const productIds: number[] = JSON.parse(storedProductIds);

    if (productIds.length > 0) {
      for (const id of productIds) {

        try {
          const result = await firstValueFrom(this.productService.getProductById(id));
          if (result) {
            this.quantityMap[id] = (this.quantityMap[id] || 0) + 1;
          }
        } catch (error) {
          console.error(`Failed to load product with ID ${id}:`, error);
        }
      }
    }
  
  }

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


  getAllProductDetails() {
    this.isLoading = true;
    this.productService.getActiveProducts().subscribe((result) => {
      if (result && result.length > 0) {
        this.products = result.slice(0, 8);
        this.moreItem = result.length > 8;
      } else {
        this.products = [];
        this.moreItem = false;
      }
      this.isLoading = false;
    }, (error) => {
      console.error('Error fetching products:', error);
      this.isLoading = false;
    });
  }

  getAllCategories() {
    this.categoryService.getActiveCategories().subscribe((result) => {
      if (result) {
        this.categories = result;
      } else {
        this.categories = [];
      }
    });
  }

  isHovered = false;

  toggleHeart(productId: number, isHovered: boolean) {
    this.hoveredProductId = isHovered ? productId : 0;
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
    (event.target as HTMLImageElement).src="./assets/imges/defaultimg.jpg";
  }

setActiveCategory(categoryId: number) {
  this.activeCategoryId = categoryId;
  this.productService.getProductsByCategoryId(categoryId).subscribe((result) => {
    if (result) {
      this.products = result; 
      this.moreItem = false;
    } else {
      this.products = [];
      this.moreItem = false;
    }
  });
}


  loadMoreProducts() {
    this.products = this.filteredProducts;
    this.moreItem = false;
  }


  goToProductPage(categoryId: number | undefined) {

    this.activeCategoryId = categoryId;
    if (categoryId !== undefined) {
    this.router.navigate(['product-list'], {
      queryParams: { categoryId: this.activeCategoryId }
    });
  }

    this.activeCategoryId = categoryId;
    if (categoryId !== undefined) {
    this.router.navigate(['product-list'], {
      queryParams: { categoryId: this.activeCategoryId }
    });
  }

  }

  goToProductDetails(productid:number){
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


  async addToCart(stock: number, productId: number): Promise<void> {

  const currentQty = this.quantityMap[productId] || 0;

  if (currentQty >= stock) {
    this.snackBar.open('Cannot add quantity to cart because it exceeds the stock count.', 'Dismiss', {
      duration: 4000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['snackbar-warning']
    });
    return;
  }

  const storedProductIds = await this.storageService.get('productids');
  let productIds: number[] = storedProductIds ? JSON.parse(storedProductIds) : [];

  this.quantityMap[productId] = currentQty + 1;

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
  if (typeof product === 'string') {
    return product || 'assets/default-image.png'; 
  }
  if (product.imageUrls && product.imageUrls.length > 0) {
    return product.imageUrls[0];
  }
  return 'assets/default-image.png'; 
}


getDisplayProducts(item: any): any[] {
  const categoryId = item.category.categoryId;
  const isExpanded = this.expandedCategories[categoryId];
  return isExpanded ? item.products : item.products.slice(0, 8);

}

shouldShowMore(item: any): boolean {

  const categoryId = item.category.categoryId;
  return item.products.length > 8;
}


// On click of "More"
// expandCategory(categoryId?: number) {
//   if (categoryId != null) {
//     this.expandedCategories[categoryId] = true;
//   }
// }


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

 fetchTaxRate() {
    this.productService.getUserTaxInfo().subscribe(
      (data) => {
        const taxData = data?.[0]; // Get the first object from the array
          this.taxValue = taxData.value;
        }
      ,
      (err) => {
      }
    );
  }
 }


