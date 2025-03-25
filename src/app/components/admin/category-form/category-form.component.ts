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
  originalCategoryName: string = '';
  isAddMode: boolean = true;
  isEditMode: boolean = false;
  hasChanges: boolean = false;  // ✅ Track changes
  status: number = 0;
  errorMessage: string = '';

  constructor(
    private categoryService: CategoryService,
    private dialogRef: MatDialogRef<CategoryFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Category | null
  ) {
    console.log("Received category data:", data);

    if (data?.categoryName) {
      this.isAddMode = false;
      this.isEditMode = true;  // ✅ Fix: Initialize `isEditMode`
      this.categoryName = data.categoryName;
      this.originalCategoryName = data.categoryName; // ✅ Store original name
      this.status = data.status;
    }
  }

  preventNumbers(event: KeyboardEvent) {
    console.log("Preventing numbers...");
    const inputChar = String.fromCharCode(event.charCode);

    if (/^\d+$/.test(inputChar)) {
      event.preventDefault();
    }
  }
  checkChanges() {
    this.hasChanges = this.categoryName.trim() !== this.originalCategoryName.trim();

    if (!this.hasChanges && !this.isAddMode) {
      this.errorMessage = "No changes detected. Modify the name to update.";
    } else {
      this.errorMessage = ""; // ✅ Clear error message when changes are made
    }
  }


  saveCategory() {
    console.log("Saving category...");

    this.categoryName = this.categoryName?.trim();

    if (!this.categoryName) {
      this.errorMessage = "Category Name should not be empty";
      return;
    }

    if (/^[^a-zA-Z0-9]/.test(this.categoryName)) {
      this.errorMessage = "Category Name should not start with a special character";
      return;
    }

    if (/^\d+$/.test(this.categoryName)) {
      this.errorMessage = "Category Name should not contain only numbers";
      return;
    }

    if (!/^[a-zA-Z0-9 ]+$/.test(this.categoryName)) {
      this.errorMessage = "Category Name should not contain special characters";
      return;
    }

    if (/^[^a-zA-Z0-9]+$/.test(this.categoryName)) {
      this.errorMessage = "Category Name should not contain only special characters";
      return;
    }

    if (!this.isAddMode && !this.hasChanges) {
      this.errorMessage = "No changes detected. Modify the name to update.";
      return;
    }


  if (!this.isAddMode && !this.hasChanges) {
    this.errorMessage = "No changes detected. Modify the name to update.";
    return;
  }


    if (this.isAddMode) {
      console.log("Adding new category...");

      const newCategory: Category = {
        categoryName: this.categoryName,
        createdBy: 1,
        status: 0
      };

      this.categoryService.addCategory(newCategory).subscribe((data) => {
        if (data && data !== "Category Saved Successfully..") {
          this.errorMessage = data;
          return;
        }
        this.errorMessage = "";
        alert(data);
        this.dialogRef.close(true);
      }, error => {
        console.error("Error saving category:", error);
        this.errorMessage = "An error occurred while saving the category.";
      });

    } else {
      console.log("Updating category...");

      const updatedCategory: Category = {
        categoryId: this.data?.categoryId,
        categoryName: this.categoryName,
        createdBy: 1,
        status: this.status
      };

      this.categoryService.updateCategory(updatedCategory).subscribe(() => {
        alert('Category updated successfully!');
        this.dialogRef.close(true);
      }, error => {
        console.error("Error updating category:", error);
        this.errorMessage = "An error occurred while updating the category.";
      });
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
