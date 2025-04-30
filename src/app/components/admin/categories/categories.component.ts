import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';  // ✅ Import MatIconModule
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Category, CategoryService } from '../../../services/category.service';
import { CategoryFormComponent } from '../category-form/category-form.component';
import { MatDialog } from '@angular/material/dialog';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatInputModule } from '@angular/material/input';
import { MatSort } from '@angular/material/sort';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatSlideToggleModule,
    MatInputModule,
    FormsModule,
    MatSelectModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css'
})
export class CategoriesComponent implements OnInit {
  categories: Category[] = [];
  displayedColumns: string[] = ['id', 'name', 'actions'];
  dataSource = new MatTableDataSource<Category>();
  filterCategories: Category[] = [];
  searchQuery: string = '';
  selectedCategory: string = 'All';
  loading: boolean = false;
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

    // Category filter options
    productTypes: string[] = ['All', 'Laptop', 'Desktop', 'CPU'];

  constructor(private categoryService: CategoryService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  applyFilter(event: Event) {
    this.searchQuery = (event.target as HTMLInputElement).value.trim().toLowerCase();

    this.filterCategories = this.categories.filter(catego =>
      catego.categoryName && catego.categoryName.toLowerCase().includes(this.searchQuery)
    );

    this.dataSource.data = this.filterCategories;

    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

  clearSearch() {
    this.searchQuery = ''; // Reset the input field
    this.filterCategories = this.categories; // Reset to original data
    this.dataSource.data = this.categories;

    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

  applyCategoryFilter() {
    if (this.selectedCategory === 'All') {
      this.filterCategories = [...this.categories]; // Show all categories
    } else {
      this.filterCategories = this.categories.filter(category =>
        category.categoryName.toLowerCase() === this.selectedCategory.toLowerCase()
      );
    }
    this.dataSource.data = this.filterCategories;
  }


  loadCategories() {
    this.loading = true;
    this.categoryService.getCategories().subscribe(
      (data) => {
        this.loading=false;
        this.categories = data;
        this.filterCategories =[...this.categories];
        this.dataSource.data = this.filterCategories;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      },
      (error) => {
        this.loading=false;
        console.error('Error fetching categories', error);
      }
    );
  }

  openAddCategoryForm() {
    console.log('Opening add category form');
    const dialogRef = this.dialog.open(CategoryFormComponent, {
      width: '350px',
      height: 'auto',
      disableClose: true,
     });

          dialogRef.afterClosed().subscribe(result => {
            if (result) {
              this.loadCategories(); // Refresh category list
            }
          });
  }

  openEditCategoryForm(category: Category) {
    console.log('Opening edit category form:', category);

    const dialogRef = this.dialog.open(CategoryFormComponent, {
      width: '350px',
      height: 'auto',
      data: category  // Pass the category object as data
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadCategories(); // Refresh category list
      }
    });
  }

  onToggleStatus(category: Category) {
    this.loading=true;
    const newStatus = category.status === 1 ? 0 : 1;
    category.status= newStatus;
    console.log(`Updating category ${category.categoryId} status to: ${newStatus}`);
    // window.location.reload();
    this.categoryService.deleteCategory(category)
      .subscribe(
        () => {
          this.loading=false;
          category.status = newStatus;  //  Update UI after successful API call

          console.log(`Category ${category.categoryId} status updated successfully!`);
        },
        (error) => {
          this.loading=false;
        console.error('Error updating category status', error)
      }
      );
  }

}
