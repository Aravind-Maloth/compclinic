import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormsModule } from '@angular/forms';  // ✅ Import FormsModule
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { Category, CategoryService } from '../../../services/category.service';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-category-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,  // ✅ Include FormsModule for ngModel
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatDialogModule,
    MatCardModule,
  ],
  templateUrl: './category-form.component.html',
  styleUrl: './category-form.component.css'

})
export class CategoryFormComponent {
  categoryName: string = '';
  isAddMode: boolean = true;
  status: number = 0; 
errorMessage:string="";
  constructor(
    private categoryService: CategoryService,
    private dialogRef: MatDialogRef<CategoryFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Category | null  // ✅ Receive category data
  ) {
    console.log("Received category data:", data);  // ✅ Log received data
  
    if (data?.categoryName) {
      this.isAddMode = false;
      this.categoryName = data.categoryName;
      this.status = data.status;
    }
  }
  
  preventNumbers(event: KeyboardEvent) {
    const inputChar = String.fromCharCode(event.charCode);
    const currentValue = (event.target as HTMLInputElement).value + inputChar;
    
    // If the current value is only numbers, prevent the input
    if (/^\d+$/.test(currentValue)) {
      event.preventDefault();
    }
  }

  saveCategory() {
    console.log("save...")
    if (!this.categoryName.trim()) {
      alert('Category name cannot be empty!');
      return;
    }

  //   const pattern = /^[A-Za-z\s]+$/; // Allows only letters and spaces
  // if (!pattern.test(this.categoryName)) {
  //   this.errorMessage = 'Only letters are allowed!';
  //   this.dialogRef.close(false);
  // } else {
  //   this.errorMessage = ''; // Clear error message if valid
  // }

    if (this.isAddMode) {
      console.log("isAdd"+this.isAddMode)
      const newCategory: Category = { categoryName: this.categoryName, createdBy: 1,status: 0};
      this.categoryService.addCategory(newCategory).subscribe((data) => {
        if (data && data !== "Category Saved Successfully") {
          this.errorMessage = data;
        } else {
          this.errorMessage = "";
        }
       
       alert(data);
       this.dialogRef.close(true);
       
      });
    } else {
      const updatedCategory: Category = { 
        categoryId: this.data?.categoryId, 
        categoryName: this.categoryName, 
        createdBy: 1,
        status: this.status

      };
      this.categoryService.updateCategory(updatedCategory).subscribe(() => {
        alert('Category updated successfully!');
        this.dialogRef.close(true);
      });
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
