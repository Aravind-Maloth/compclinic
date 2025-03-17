import { Component, OnInit } from '@angular/core';
import { Product, ProductService } from '../../services/product.service';
import { StorageService } from '../../services/StorageService.service';
import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../footer/footer.component';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-product-details',
  imports: [NavbarComponent, FooterComponent, CommonModule, MatIconModule],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.css',
})
export class ProductDetailsComponent implements OnInit {
  product: Product | null = null;
  productid: number = 0;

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
}
