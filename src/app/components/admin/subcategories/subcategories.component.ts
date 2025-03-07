import { Component, OnInit } from '@angular/core';
import { Subcategory, SubcategoryService } from '../../../services/subcategory.service';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { SubCategoryFormComponent } from '../subcategory-form/subcategory-form.component';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

@Component({
  selector: 'app-subcategories',
  imports: [
    CommonModule,
     MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatListModule,
        MatIconModule,
        FormsModule,
        MatTableModule,
        MatSlideToggleModule
  ],
  templateUrl: './subcategories.component.html',
  styleUrl: './subcategories.component.css'
})
export class SubcategoriesComponent implements OnInit{
  subcategories: Subcategory[] = [];

  constructor(private subcategoryService: SubcategoryService,
     private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    console.log('ngonInit..');
    this.loadSubcategories();
  }

  loadSubcategories() {    
    console.log('data..');
    this.subcategoryService.getSubcategories().subscribe(
      (data) => {
        this.subcategories = data;
        console.log("subcategories Data:"+data);
      },
      (error) => {
        console.error('Error fetching subcategories', error);
      }
    );
  }

  openAddSubCategoryDialog() {
      const dialogRef = this.dialog.open(SubCategoryFormComponent, { 
        width: '500px',  // Ensure form fits properly
    height: 'auto',
    disableClose: true});
  
      dialogRef.afterClosed().subscribe(result => {
        if (result) {
          this.loadSubcategories(); // Refresh category list
        }
      });
    }

    openEditCategoryForm(subcategory: Subcategory) {
        console.log('Opening edit category form:', subcategory);
      
        const dialogRef = this.dialog.open(SubCategoryFormComponent, {
          width: '500px',
         height: 'auto',  // Let height adjust dynamically
        
        disableClose: true,

          data: subcategory  
        });
      
        dialogRef.afterClosed().subscribe(result => {
          if (result) {
            this.loadSubcategories(); // Refresh category list
          }
        });
      }
      
      onToggleStatus(subcategory: Subcategory) {
        const newStatus = subcategory.updateSubProductStatus === 1 ? 0 : 1;
        subcategory.updateSubProductStatus= newStatus;
        console.log(`Updating category ${subcategory.subcategoryId} status to: ${newStatus}`);
        
        this.subcategoryService.deleteSubcategory(subcategory)
          .subscribe(
            () => {
              subcategory.updateSubProductStatus = newStatus;  // ✅ Update UI after successful API call
              console.log(`Category ${subcategory.categoryId} status updated successfully!`);
            },
            (error) => console.error('Error updating category status', error)
          );
      }
      
}
