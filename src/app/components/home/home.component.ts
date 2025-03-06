import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { FooterComponent } from '../footer/footer.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { RouterModule } from '@angular/router';
@Component({
  selector: 'app-home',
  imports: [
    CommonModule,
    CarouselModule,
     MatIconModule,
     MatCardModule ,
     FooterComponent,
     NavbarComponent,
      RouterModule,

  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  products = [
    { name: "Product 1", description: "High-quality product.", price: 25, image: "assets/imges/img_01.png" },
    { name: "Product 2", description: "Stylish and durable.", price: 30, image: "assets/imges/img_02.png" },
    { name: "Product 3", description: "Best in class.", price: 20, image: "assets/imges/img_03.png" },
    { name: "Product 4", description: "Affordable luxury.", price: 40, image: "assets/imges/img_04.png" },
    { name: "Product 5", description: "Latest model.", price: 50, image: "assets/imges/img_05.png" },
    { name: "Product 6", description: "Great features.", price: 35, image: "assets/imges/img_06.png" },
    { name: "Product 7", description: "Premium quality.", price: 45, image: "assets/imges/img_08.png" },
    { name: "Product 8", description: "Best value.", price: 28, image: "assets/imges/img_09.png" },
    { name: "Product 9", description: "Highly rated.", price: 22, image: "assets/imges/img_10.png" },
    { name: "Product 10", description: "Durable and stylish.", price: 38, image: "assets/imges/img_11.png" },
    { name: "Product 11", description: "Top seller.", price: 55, image: "assets/imges/img_11.png" },
    { name: "Product 12", description: "Excellent choice.", price: 60, image: "assets/imges/img_12.png" }
  ];
  
}
