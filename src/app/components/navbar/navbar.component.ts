import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { AboutusComponent } from '../aboutus/aboutus.component';
import { Router, RouterModule } from '@angular/router';
import { AdminLoginComponent } from '../admin-login/admin-login.component';
import { Product, ProductService } from '../../services/product.service';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { StorageService } from '../../services/StorageService.service';

@Component({
  selector: 'app-navbar',
  imports: [
    CommonModule,
    MatToolbarModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatSidenavModule,
    RouterModule,
    // AdminLoginComponent,
    MatButtonModule,
    MatPaginatorModule
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  dataSource = new MatTableDataSource<Product>();
  constructor(private router: Router,private productService: ProductService,private storage: StorageService) {}
  ngOnInit(): void {}

  goToWishlist() {
    this.router.navigate(['wishlist']);
  }

  goToCart() {
    this.router.navigate(['cartlist']);
  }

  goToSearch(event: Event){
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    console.log(filterValue);

    this.storage.set('productName', filterValue.toString());
    this.router.navigate(['product-list']);

  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.filteredProducts = this.products.filter(product =>
      product.productName && product.productName.toLowerCase().includes(filterValue)
    );

    this.dataSource.data = this.filteredProducts;

  }

  isMenuOpen=false;

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }
}
