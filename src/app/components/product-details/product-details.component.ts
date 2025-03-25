import { Component, OnInit } from '@angular/core';
import { Product, ProductService } from '../../services/product.service';
import { StorageService } from '../../services/StorageService.service';
import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';

@Component({
  selector: 'app-product-details',
  imports: [
    NavbarComponent,
    FooterComponent,
    CommonModule,
    MatIconModule,
    MatCardModule,
    MatTableModule,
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
    loading: boolean = true; // Show loader initially
    visibleCards = 4;
    startIndex = 0;

  constructor(
    private productService: ProductService,
    private storageService: StorageService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const productidfromstorage = this.storageService.get('productid');
    if (productidfromstorage) {
      this.productid = Number(productidfromstorage);
    }

    this.getProductDetailsById(this.productid);

    this.fetchSimilarProducts();
    setTimeout(() => {
      console.log("Products after fetching:", this.products);
    }, 3000); // Wait for API response

  }

  isHovered = false;

  toggleHeart(state: boolean) {
    this.isHovered = state;
  }
  goToProductDetails(productid:number){
    this.storageService.set('productid',productid.toString());
    this.router.navigate(['product-details']);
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
    console.log(productsId);
    this.productService.getProductById(productsId).subscribe((result) => {
      if (result) {
        this.product = result;
        console.log(result);
      } else {
        this.product = null;
      }
    });
    this.storageService.remove('productid');
  }
  getImageSrc(image: string | null): string {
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

  generalData = [
    {
      property: 'Sales Package',
      value: 'Laptop, Power Adaptor, User Guide, Warranty Documents',
    },
    { property: 'Model Number', value: '15-fa1351TX' },
    { property: 'Part Number', value: 'A18QBPA' },
    { property: 'Model Name', value: '15-fa1351TX' },
    { property: 'Series', value: 'Victus' },
    { property: 'Color', value: 'Performance Blue' },
    { property: 'Battery Backup', value: 'Up to 2 Hours and 30 Minutes' },
  ];

  processorinfo = [
    { property: 'Graphic Memory Capacity', value: '4GB' },
    { property: 'Processor Brand', value: 'Intel' },
    { property: 'Processor Name', value: 'Core i5' },
    { property: 'SSD Capacity', value: '512 GB' },
    { property: 'RAM', value: '16 GB' },
  ];

  goToProductPage() {
    // Navigate to a new page, passing the product data or category ID to the next page
    this.storageService.set(
      'activeCategoryId',
      this.activeCategoryId.toString()
    );
    this.router.navigate(['product-list']);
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

fetchSimilarProducts() {
  this.isLoading = true;

  this.productService.getProducts().subscribe(
    (products) => {
      console.log("Fetched products:", products);
      this.products = products.length ? products : [];
      this.isLoading = false;
    },
    (error) => {
      console.error("Error fetching products:", error);
      this.isLoading = false;
    }
  );







  }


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



}
