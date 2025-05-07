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
  hoveredProductId: number = 0;
  products: any[] = [];
  product: any;

  wishlist: any;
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

  
  ngOnInit(): void {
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
    this.viewportScroller.scrollToPosition([0, 0]);
   // this.getAllProductDetails();
    //this.getAllCategories();
    this.updateWishlist();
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
          console.log("categoryProductMap:",this.categoryProductMap);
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


  // (Other methods like wishlist, addToCart, image error etc. remain the same)

  getAllProductDetails() {
    this.isLoading = true; // Show loader before fetching products
    this.productService.getActiveProducts().subscribe((result) => {
      if (result && result.length > 0) {
        console.log('Fetched Products:', result);
        this.products = result.slice(0, 8);
        this.moreItem = result.length > 8;
      } else {
        this.products = [];
        this.moreItem = false;
      }
      this.isLoading = false; // Ensure loader is hidden after fetching data
    }, (error) => {
      console.error('Error fetching products:', error);
      this.isLoading = false; // Hide loader in case of an error
    });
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

  // addToWishlist(productId: number) {
  //   let stored = this.storageService.get('wishlist');
  //   let productIds: number[] = stored ? JSON.parse(stored) : [];

  //   if (!productIds.includes(productId)) {
  //     productIds.push(productId);
  //     this.storageService.set('wishlist', JSON.stringify(productIds));
  //     this.updateWishlist(); // Refresh list
  //     window.dispatchEvent(new Event('storage')); // Notify others
  //   }
  // }
  toggleWishlist(productId: number) {
    console.log("whislit id:",productId)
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

    snackBarRef.onAction().subscribe(() => {
      this.router.navigate(['/wishlist']); // Navigate to wishlist on action click
    });
    }

    this.storageService.set('wishlist', JSON.stringify(productIds));
    this.updateWishlist(); // Refresh list in view
    window.dispatchEvent(new Event('storage')); // Notify other components
  }


  updateWishlist() {
    let stored = this.storageService.get('wishlist');
    this.wishlist = stored ? JSON.parse(stored) : [];
  }

  isInWishlist(productId: number): boolean {
    return this.wishlist.includes(productId);
  }

  // getImageSrc(image: string | null): string {
  //   if (!image) {
  //     return 'assets/default-image.png';
  //   }
  //   if (image.startsWith('http')) {
  //     return image;
  //   }
  //   return `data:image/png;base64,${image}`;
  // }

  // getImageSrc(image: string | null): string {
  //   if (!image) {
  //     return 'assets/imges/defaultimg.jpg';
  //   }
  //   if (image.startsWith('http')) {
  //     return image;
  //   }
  //   return `data:image/png;base64,${image}`;
  // }

 setDefaultImage(event: Event) {
    (event.target as HTMLImageElement).src="./assets/imges/defaultimg.jpg";
  }

setActiveCategory(categoryId: number) {
  this.activeCategoryId = categoryId;
  this.productService.getProductsByCategoryId(categoryId).subscribe((result) => {
    if (result) {
      this.products = result;  // Show all products without limiting to 6
      this.moreItem = false;   // No need for "More" button
    } else {
      this.products = [];
      this.moreItem = false;
    }
  });
}


  loadMoreProducts() {
    this.products = this.filteredProducts; // Show all
    this.moreItem = false; // Hide the button
  }


  goToProductPage(categoryId: number | undefined) {
    // Navigate to a new page, passing the product data or category ID to the next page

    console.log("activeCategoryID:"+this.activeCategoryId);
    console.log("item:"+categoryId);
    this.activeCategoryId = categoryId;
    console.log("activeC:"+this.activeCategoryId);
    if (categoryId !== undefined) {
    this.router.navigate(['product-list'], {
      queryParams: { categoryId: this.activeCategoryId }
    });
  }


    console.log("activeCategoryID:"+this.activeCategoryId);
    console.log("item:"+categoryId);
    this.activeCategoryId = categoryId;
    console.log("activeC:"+this.activeCategoryId);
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
      return; // ⛔ Prevent adding to cart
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
  
    // Update cart count
    this.storageService.updateCartCount();
  
    // Show snackBar with "View Cart" action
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





// new code for image display

getImageSrc(product: Product | string): string {
  if (typeof product === 'string') {
    return product || 'assets/default-image.png'; // Return the string URL or default image if empty
  }
  if (product.imageUrls && product.imageUrls.length > 0) {
    return product.imageUrls[0]; // Return the first image from the product
  }
  return 'assets/default-image.png'; // Return default image if no images available
}


// new setactive category items  code


// Get products to display (max 6 unless expanded)
getDisplayProducts(item: any): any[] {
  const categoryId = item.category.categoryId;
  const isExpanded = this.expandedCategories[categoryId];
  return isExpanded ? item.products : item.products.slice(0, 8);

}

// Check if "More" button should be shown
shouldShowMore(item: any): boolean {
  console.log("product length :", item.products.length);
  // console.log("Category:", item?.category?.categoryId, "Products count:", item?.products?.length);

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
   console.log("cartItemData:"+cartItem)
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
        console.log('error:', err);
      }
    );
  }
}
