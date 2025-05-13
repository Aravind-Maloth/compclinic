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
import { firstValueFrom } from 'rxjs';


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
    quantityMap: { [productId: number]: number } = {};

  constructor(
    private productService: ProductService,
    private storageService: StorageService,
    private router: Router,
    private snackBar: MatSnackBar,
    private route: ActivatedRoute,
  ) {}

  async ngOnInit(): Promise<void> {
  
  const storedProductIds = await this.storageService.get('productids');
  
  if (storedProductIds) {
    const productIds: number[] = JSON.parse(storedProductIds);

    if (productIds.length > 0) {
      for (const id of productIds) {
        console.log("productId:", id);

        try {
          const result = await firstValueFrom(this.productService.getProductById(id));

          if (result) {
            console.log("quantity Map Value...", this.quantityMap[id]);
            this.quantityMap[id] = (this.quantityMap[id] || 0) + 1;
          }
        } catch (error) {
          console.error(`Error loading product with ID ${id}:`, error);
        }
      }
    }
  }

  
  this.route.queryParams.subscribe(params => {
    this.productid = +params['productId'];
    console.log('Active Product ID:', this.productid);
    this.getProductDetailsById(this.productid);
  });

  
  this.updateWishlist();
  window.addEventListener('storage', () => this.updateWishlist());
}
  
  goToProductDetails(productid:number){
    if (productid !== undefined) {
      this.router.navigate(['product-details'], {
        queryParams: { productId: productid }
      });
  }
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

  getProductDetailsById(productsId: number) {
    this.isLoading = true;
    console.log(productsId);
    this.productService.getUserProductById(productsId).subscribe((result) => {
      if (result) {
        this.product = result;
        console.log(result);
      } else {
        this.product = null;
      }

      if (this.product?.productId) {
          this.productService.getUserSimilarProducts(this.product.productId).subscribe(
            (data) => {
              this.products = data;
              this.isLoading = false;
            },
            (error) => {
              console.error('Error fetching products', error);
            }
          );
        }

      this.selectedImageUrl = this.product?.imageUrls?.[0] ?? null;
    });

    this.storageService.remove('productid');
  }

  getProductBySubcategoryId(subcategoryId: number | undefined) {
    console.log("SC"+subcategoryId+" productId:"+this.product?.productId);
    this.productService.getActiveProductBySubCategoryId(subcategoryId).subscribe((result) => {
      console.log(" dddd:"+JSON.stringify(result));
      if (result) {
        this.products = result.filter(p => p.productId !== this.product?.productId);
        console.log(" dddd:"+JSON.stringify(this.products));
      } else {
        this.products = [];
      }

      this.selectedImageUrl = this.product?.imageUrls?.[0] ?? null;
    });
    this.storageService.remove('productid');
  }

  getImageSrc(image: string | null | undefined): string {
    if (!image) {
      return 'assets/default-image.png';
    }
    if (image.startsWith('http')) {
      return image;
    }
    return `data:image/png;base64,${image}`;
  }
  setDefaultImage(event: Event) {
    (event.target as HTMLImageElement).src="./assets/imges/defaultimg.jpg";
  }
  displayedColumns: string[] = ['property', 'value'];



  goToProductPage() {
    // Navigate to a new page, passing the product data or category ID to the next page
    this.storageService.set(
      'activeCategoryId',
      this.activeCategoryId.toString()
    );
    this.router.navigate(['product-list']);
  }

 async buyNowCart(productid: number) {
    const cartProducts = await this.storageService.get('productids');
    let productIds: number[] = cartProducts ? JSON.parse(cartProducts) : [];

    // Add the new product to the array
    productIds.push(productid);

    // Save the updated array back to local storage
    await this.storageService.set('productids', JSON.stringify(productIds));

    // Navigate to cart page
    this.router.navigate(['cartlist']);
  }

  toggleHeart(productId: number, isHovered: boolean) {
    this.hoveredProductId = isHovered ? productId : 0;
  }


  async toggleWishlist(productId: number) {
    const stored = await this.storageService.get('wishlist');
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


async addToCart(stock: number, productId: number): Promise<void> {
  console.log("Adding to cart:", productId);

  const currentQty = this.quantityMap[productId] || 0;

  if (currentQty >= stock) {
    console.log("Quantity limit reached.");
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
    // Await fetching product IDs from storage
    const storedProductIds = await this.storageService.get('productids');
    let productIds: number[] = storedProductIds ? JSON.parse(storedProductIds) : [];

    //  Update quantity map
    this.quantityMap[productId] = currentQty + 1;

    // Add product ID (optional: remove duplicates if necessary)
    productIds.push(productId);

    // Save back updated IDs to storage
    await this.storageService.set('productids', JSON.stringify(productIds));

    // Update cart count (assumed to be synchronous)
    this.storageService.updateCartCount();

    //  Snackbar with "View Cart" option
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
    console.error('Error adding to cart:', error);
    this.snackBar.open('Something went wrong while adding the product to cart.', 'Dismiss', {
      duration: 4000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['snackbar-error']
    });
  }
}





// fetchSimilarProducts() {
//   this.isLoading = true;

//   this.productService.getProducts().subscribe(
//     (products) => {
//       console.log("Fetched products:", products);
//       this.products = products.length ? products : [];
//       this.isLoading = false;
//     },
//     (error) => {
//       console.error("Error fetching products:", error);
//       this.isLoading = false;
//     }
//   );

//   }


  get translateX() {
    return -this.startIndex * (100 / this.visibleCards);
  }

  prevSlide() {
    if (this.startIndex > 0) {
      this.startIndex--;
    }
  }

  nextSlide() {
    if (this.startIndex + this.visibleCards < this.products.length) {
      this.startIndex++;
    }
  }

  onThumbnailClick(url: string) {
    this.selectedImageUrl = url;
  }


  goToCheckout(productId: number): void {
    this.productService.getUserProductById(productId).subscribe((result) => {
      
      this.product = result;  
     
      const taxRate = 0.06625;
      const taxValue = this.product.price * taxRate;
      const totalPriceValue =this.product.price * (1.06625);
      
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
}
