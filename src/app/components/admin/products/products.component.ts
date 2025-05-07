import { Component, OnInit, ViewChild } from '@angular/core';
import { Product, ProductService } from '../../../services/product.service';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ProductFormComponent } from '../product-form/product-form.component';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { Console } from 'console';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { StorageService } from '../../../services/StorageService.service';
import { MatOptionModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-products',
  standalone:true,
  imports: [
    CommonModule,
     MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatListModule,
        MatIconModule,
        FormsModule,
        MatTableModule,
        MatDialogModule,
        MatSlideToggleModule,
        MatPaginatorModule,
        MatOptionModule,
        MatProgressSpinnerModule,
        MatTooltipModule
  ],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent implements OnInit{
  products: Product[] = [];
  displayedColumns: string[] = ['name', 'price', 'stock', 'productImage', 'actions'];
  dataSource = new MatTableDataSource<Product>();
  filteredProducts: Product[] = [];
  searchQuery: string = '';
  selectedCategory: string = 'All';
  loading: Boolean = false;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private productService: ProductService,public dialog: MatDialog,private storage: StorageService) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  /** Fetch all products */
  loadProducts() {
    this.loading = true;
    this.productService.getProducts().subscribe(
      (data) => {
        this.loading = false;
        this.products = data;
        this.filteredProducts = [...this.products]; // Maintain a copy for filtering
        this.dataSource.data = this.filteredProducts;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        console.log('data of products:'+this.products);
      },
      (error) => {
        this.loading = false;
        console.error('Error fetching products', error);
      }
    );
  }

  applyFilter(event: Event) {
    this.searchQuery = (event.target as HTMLInputElement).value.trim().toLowerCase();

    this.filteredProducts = this.products.filter(product =>
      product.productName && product.productName.toLowerCase().includes(this.searchQuery)
    );

    this.dataSource.data = this.filteredProducts;

    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

  clearSearch() {
    this.searchQuery = ''; // Reset the input field
    this.filteredProducts = this.products; // Reset to original data
    this.dataSource.data = this.products;

    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

  applyProductFilter() {
    if (this.selectedCategory === 'All') {
      this.filteredProducts = [...this.products]; // Show all products
    } else {
      const categoryIdNumber = Number(this.selectedCategory); // Convert to number
      this.filteredProducts = this.products.filter(product =>
        product.categoryId === categoryIdNumber
      );
    }
    this.dataSource.data = this.filteredProducts;
  }




  openAddProductDialog(): void {
    const dialogRef = this.dialog.open(ProductFormComponent, {

      // Add custom class for styling
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadProducts(); // Reload product list after adding
      }
    });
  }

  getImageSrc(image: string | null): string {
    if (!image) {
      return 'assets/defaultimg.png';
    }
    if (image.startsWith('http')) {
      return image;
    }
    return `data:image/png;base64,${image}`;
  }


  openEditProductForm(product: Product) {
    console.log('Opening edit product form:', product);
    const clonedProduct = structuredClone(product);
    const dialogRef = this.dialog.open(ProductFormComponent, {

      disableClose: true,
      data: clonedProduct
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadProducts(); // Refresh product list

      }
    });
  }

  onToggleStatus(product: Product) {
    this.loading = true;
    const newStatus = product.updateProductStatus === 1 ? 0 : 1;
    product.updateProductStatus = newStatus;
    console.log(`Updating product ${product.productId} status to: ${newStatus}`);
    this.productService.deleteProduct(product.productId, newStatus)
      .subscribe(
          () => {
            this.loading = false;
              product.updateProductStatus = newStatus;
              console.log(`Product ${product.productId} status updated successfully!`);
          },
          (error) => {
            this.loading = false;
            console.error('Error updating product status', error)
          }
      );
  }

}
