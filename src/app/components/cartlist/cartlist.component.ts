import { Component, OnInit } from '@angular/core';
import { NavbarComponent } from "../navbar/navbar.component";
import { FooterComponent } from "../footer/footer.component";
import { Product, ProductService } from '../../services/product.service';
import { StorageService } from '../../services/StorageService.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cartlist',
  imports: [NavbarComponent, FooterComponent,CommonModule],
  templateUrl: './cartlist.component.html',
  styleUrl: './cartlist.component.css'
})
export class CartlistComponent implements OnInit {
  products:Product[]=[];
  productId:number =0;
  qantityCount:number=0;
  totalPrice:number=0;
  productPrice:number=0;

  constructor(private productService: ProductService,
      private router: Router,
      private storageService: StorageService){}

  ngOnInit(): void {
     const selectedProductId =this.storageService.get('productid');
     if(selectedProductId){
      this.productId = Number(selectedProductId);
      if(this.productId !=0){
        this.loadProductsIntoCart(this.productId);
      }
      console.log(selectedProductId);
     }
  }

  loadProductsIntoCart(prodId:number){
    this.productService.getProductById(prodId).subscribe((result)=>{
      if(result){
        this.products.push(result);
        console.log(this.products);
      }
    });
    // this.storageService.remove('productid');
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
