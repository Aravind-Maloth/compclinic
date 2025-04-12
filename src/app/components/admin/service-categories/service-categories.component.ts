import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { ServiceCategory, ServiceCategoryService } from '../../../services/serviceCategory.service';
import { MatDialog } from '@angular/material/dialog';
import { MatSort } from '@angular/material/sort';
import { ServiceCategoryComponent } from '../service-category/service-category.component';
import { MatIconModule } from '@angular/material/icon';
import { StorageService } from '../../../services/StorageService.service';

@Component({
  selector: 'app-service-categories',
  imports: [
        CommonModule,
        MatButtonModule,
        MatTableModule,
        MatIconModule,
        MatPaginatorModule,
        MatSlideToggleModule,
        MatInputModule,
        FormsModule
  ],
  templateUrl: './service-categories.component.html',
  styleUrl: './service-categories.component.css'
})
export class ServiceCategoriesComponent implements OnInit{
  serviceCategories: ServiceCategory[] = [];
  displayedColumns: string[] = ['id', 'name','serviceCatImage', 'actions'];
  dataSource = new MatTableDataSource<ServiceCategory>();
  filterServiceCategories: ServiceCategory[] = [];
  searchQuery: string = '';

    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

 constructor(private serviceCategoryService: ServiceCategoryService,private storage: StorageService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadServiceCategories();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  applyFilter(event: Event) {
    this.searchQuery = (event.target as HTMLInputElement).value.trim().toLowerCase();

    this.filterServiceCategories = this.serviceCategories.filter(servicecat =>
      servicecat.serviceCatName && servicecat.serviceCatName.toLowerCase().includes(this.searchQuery)
    );

    this.dataSource.data = this.filterServiceCategories;

    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

  clearSearch() {
    this.searchQuery = ''; // Reset the input field
    this.filterServiceCategories = this.serviceCategories; // Reset to original data
    this.dataSource.data = this.serviceCategories;

    if (this.paginator) {
      this.paginator.firstPage();
    }
  }



  loadServiceCategories() {
    this.serviceCategoryService.getServiceCategories().subscribe(
      (data) => {
        console.log('loadservicescategoris --->'+JSON.stringify(data))
        this.serviceCategories = data;
        this.filterServiceCategories =[...this.serviceCategories];
        this.dataSource.data = this.filterServiceCategories;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      },
      (error) => {
        console.error('Error fetching serviceCategories', error);
      }
    );
  }

    openAddServiceCategoryForm() {
      console.log('Opening add category form');
      const dialogRef = this.dialog.open(ServiceCategoryComponent, {
        width: '450px',
        // height: 'auto',
        // panelClass: 'custom-dialog-container',
        disableClose: true,
       });

            dialogRef.afterClosed().subscribe(result => {
              if (result) {
                this.loadServiceCategories();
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

    openEditServiceCategoryForm(serviceCategory: ServiceCategory) {
        console.log('Opening edit serviceCategory form:', serviceCategory);
        this.storage.set('serviceCategoryId', JSON.stringify({ id: serviceCategory.id }));
        const dialogRef = this.dialog.open(ServiceCategoryComponent, {
          width: '450px',
          height: '550px', // Set a fixed height
          panelClass: 'custom-dialog-container', // Apply custom styling
          disableClose: true,
          data: serviceCategory  // Pass the category object as data

        });

        dialogRef.afterClosed().subscribe(result => {
          if (result) {
            this.loadServiceCategories(); // Refresh category list
          }
        });
    }

   onToggleStatus(serviceCategory: ServiceCategory) {
        const newStatus = serviceCategory.status === 1 ? 0 : 1;
        serviceCategory.status= newStatus;
        console.log(`Updating serviceCategory ${serviceCategory.id} status to: ${newStatus}`);

        this.serviceCategoryService.deleteCategory(serviceCategory)
      .subscribe(
        (response) => {
          serviceCategory.status = newStatus;
          alert(response);  // ✅ Display JSON response message
          console.log(`Category ${serviceCategory.id} status updated successfully!`);
        },
        (error) => console.error('Error updating serviceCategory status', error)
      );
   }

}
