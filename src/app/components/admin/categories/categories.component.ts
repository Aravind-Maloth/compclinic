import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';  // ✅ Import MatIconModule
import { MatTableModule } from '@angular/material/table';
import { Category, CategoryService } from '../../../services/category.service';
import { CategoryFormComponent } from '../category-form/category-form.component';
import { MatDialog } from '@angular/material/dialog';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,   // ✅ Add MatIconModule here
    MatTableModule,
    MatSlideToggleModule
  ],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css'
})
export class CategoriesComponent implements OnInit {
  categories: Category[] = [];
  constructor(private categoryService: CategoryService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe(
      (data) => {
        this.categories = data;
        console.log("categoriesdata"+this.categories);
      },
      (error) => {
        console.error('Error fetching categories', error);
      }
    );
  }

  openAddCategoryForm() {
    console.log('Opening add category form');
    const dialogRef = this.dialog.open(CategoryFormComponent, { 
      width: '500px', 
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
      width: '500px',
     height:"auto",
      data: category  // ✅ Pass the category object as data
    });
  
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadCategories(); // Refresh category list
      }
    });
  }
  
  onToggleStatus(category: Category) {
    const newStatus = category.status === 1 ? 0 : 1;
    category.status= newStatus;
    console.log(`Updating category ${category.categoryId} status to: ${newStatus}`);
    
    this.categoryService.deleteCategory(category)
      .subscribe(
        () => {
          category.status = newStatus;  // ✅ Update UI after successful API call
          console.log(`Category ${category.categoryId} status updated successfully!`);
        },
        (error) => console.error('Error updating category status', error)
      );
  }
  
}
