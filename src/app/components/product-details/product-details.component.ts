import { Component, OnInit } from '@angular/core';
import { Product, ProductService } from '../../services/product.service';
import { StorageService } from '../../services/StorageService.service';
import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table'

@Component({
  selector: 'app-product-details',
  imports: [NavbarComponent, FooterComponent, CommonModule, MatIconModule,  MatCardModule,
    MatTableModule ],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css',
})
export class ProductDetailsComponent implements OnInit {
  product: Product | null = null;
  productid: number = 0;
  processorData: any;
  similarProducts: Product[] = [];
  isLoading: boolean = false;

  constructor(
    private productService: ProductService,
    private storageService: StorageService
  ) {}

  ngOnInit(): void {
    const productidfromstorage = this.storageService.get('productid');
    if (productidfromstorage) {
      this.productid = Number(productidfromstorage);
    }

    this.getProductDetailsById(this.productid);

    this.fetchSimilarProducts();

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
      return 'assets/default-image.png'; // ✅ Fallback image
    }
    if (image.startsWith('http')) {
      return image; // ✅ If it's already a URL, return as is.
    }
    return `data:image/png;base64,${image}`; // ✅ Convert Base64 to image source
  }

  setDefaultImage(event: Event) {
    (event.target as HTMLImageElement).src="./assets/imges/defaultimg.jpg"; // Set your default image path
  }


  displayedColumns: string[] = ['property', 'value'];

  generalData = [
    { property: 'Sales Package', value: 'Laptop, Power Adaptor, User Guide, Warranty Documents' },
    { property: 'Model Number', value: '15-fa1351TX' },
    { property: 'Part Number', value: 'A18QBPA' },
    { property: 'Model Name', value: '15-fa1351TX' },
    { property: 'Series', value: 'Victus' },
    { property: 'Color', value: 'Performance Blue' },
    { property: 'Battery Backup', value: 'Up to 2 Hours and 30 Minutes' }
  ];

  processorinfo = [
    { property: 'Graphic Memory Capacity', value: '4GB' },
    { property: 'Processor Brand', value: 'Intel' },
    { property: 'Processor Name', value: 'Core i5' },
    { property: 'SSD Capacity', value: '512 GB' },
    { property: 'RAM', value: '16 GB' }
  ];

  fetchSimilarProducts() {
    this.isLoading = true; // Show loader

    this.productService.getProducts().subscribe(
      (products) => {
        this.similarProducts = products;
        this.isLoading = false; // Hide loader after fetching
      },
      (error) => {
        console.error("Error fetching similar products:", error);
        this.isLoading = false; // Hide loader on error
      }
    );
  }

}
