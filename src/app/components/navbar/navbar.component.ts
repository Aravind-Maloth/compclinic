import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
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
import { Category, CategoryService } from '../../services/category.service';
import { SubcategoriesComponent } from '../admin/subcategories/subcategories.component';
import { subscribe } from 'diagnostics_channel';
import { MatMenuModule } from '@angular/material/menu';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import {
  trigger,
  transition,
  style,
  animate,
  query,
  stagger,
} from '@angular/animations';

@Component({
  selector: 'app-navbar',
  standalone: true,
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

    MatMenuModule
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
  animations: [
    trigger('navItemAnimation', [
      transition(':enter', [
        query(
          '.nav-links a, .dropdown-container, .close-nav-btn',
          [
            style({ opacity: 0, transform: 'translateX(100px)' }),
            stagger(100, [
              animate(
                '600ms ease-out',
                style({ opacity: 1, transform: 'translateX(0)' })
              ),
            ]),
          ],
          { optional: true }
        ),
      ]),
    ]),
  ],
  
})
export class NavbarComponent {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  dataSource = new MatTableDataSource<Product>();
  constructor(private router: Router, private storageService: StorageService,
              private service: CategoryService
  ) {}
  
  isMenuOpen = false;
  isOnWishlistPage = false;
  isOnCartPage = false;
  cartCount: number = 0;
  categories: Category[]=[];

  ngOnInit(): void {
    this.loadCategories();
    this.isOnWishlistPage = this.router.url.includes('wishlist');
    this.storageService.cartCount$.subscribe(count => {
      this.cartCount = count;
    });
    // this.updateCartCount();
  }

  // updateCartCount(): void {
  //   const storedProductIds = this.storageService.get('productids');
  //   if (storedProductIds) {
  //     const productIds: number[] = JSON.parse(storedProductIds);
  //     this.cartCount = productIds.length;
  //   } else {
  //     this.cartCount = 0;
  //   }
  // }
  

  @ViewChild('navLinks') navLinks!: ElementRef;

  onDocumentClick(event: MouseEvent): void {
    const clickedInside = this.navLinks.nativeElement.contains(event.target);
    if (!clickedInside && this.isMenuOpen) {
      this.isMenuOpen = false;
    }
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  goToCart() {
    this.router.navigate(['cartlist']);
  }
   goToWishlist() {
    this.router.navigate(['wishlist']).then(() => {
      this.isOnWishlistPage = true;
    });
  }


  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.filteredProducts = this.products.filter(product =>
      product.productName && product.productName.toLowerCase().includes(filterValue)
    );

    this.dataSource.data = this.filteredProducts;

  }

  goToSearch(event: Event){
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    console.log(filterValue);

    this.storageService.set('productName', filterValue.toString());
    this.router.navigate(['product-list']);

  }

  loadCategories() {
    this.service.getUserActiveCategories().subscribe(
      (data) => {
        this.categories = data;
      },
      (error) => {
        console.error('Error fetching products', error);
      }
    );
  }

  goToCategory(categoryId: number | undefined) {
    if (categoryId !== undefined) {
    this.router.navigate(['product-list'], {
      queryParams: { categoryId: categoryId }
    });

    }
  }

  onLogoClick(event: MouseEvent): void {
    if (this.router.url === '/') {
      event.preventDefault(); // prevent default anchor navigation
      window.location.reload(); // force full page reload
    }

  }
}
