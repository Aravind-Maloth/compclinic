import { Component, Inject, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { Category, CategoryService } from '../../../services/category.service';
import {
  Subcategory,
  SubcategoryService,
} from '../../../services/subcategory.service';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-category-form',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    MatSelectModule,
    MatOptionModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './subcategory-form.component.html',
  styleUrls: ['./subcategory-form.component.css'],
})
export class SubCategoryFormComponent implements OnInit {
  subcategoryName: string = '';
  categoryId: number = 0;
  categories: Category[] = [];
  isAddMode: boolean = true;
  status: number = 0;
  errorMessage: string = '';
  loading: Boolean = false;

  constructor(
    private subCategoryService: SubcategoryService,
    private snackBar: MatSnackBar,
    private categoryService: CategoryService,
    private dialogRef: MatDialogRef<SubCategoryFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Subcategory | null
  ) {

    if (data?.subcategoryName) {
      this.isAddMode = false;
      this.subcategoryName = data.subcategoryName;
      this.categoryId = data.categoryId ?? 0;
      this.status = data.updateSubProductStatus;
    }
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  preventNumbers(event: KeyboardEvent) {
    const inputChar = String.fromCharCode(event.charCode);

    if (!/^[a-zA-Z0-9 ]$/.test(inputChar)) {
      event.preventDefault();
      return;
    }

    if (this.subcategoryName.length === 0 && inputChar === ' ') {
      event.preventDefault();
      return;
    }
     setTimeout(() => {
      this.subcategoryName = this.subcategoryName.trimStart();
  }, 0);

  }

  loadCategories() {
    this.loading = true;
    this.categoryService.getActiveCategories().subscribe(
      (data) => {
        this.loading = false;
        this.categories = data;
      },
      (error) => {
        this.loading = false;
        console.error('Error fetching categories', error);
      }
    );
  }
  clearErrorMessage() {
    this.loading = false;
    this.errorMessage = '';
  }

  saveSubCategory() {
    this.loading = true;
    this.errorMessage = ""; 

    this.errorMessage = '';

    if (this.categoryId === 0) {
      this.loading = false;
      this.errorMessage = 'Select a Category';
      return;
    }

    this.subcategoryName = this.subcategoryName.trim();

    if (!this.subcategoryName) {
      this.loading = false;
      this.errorMessage = "Subcategory Name should not be empty";
      return;
    }

    let trimmedName = this.subcategoryName.toLowerCase();

    if (!/^[a-zA-Z][a-zA-Z0-9 ]*$/.test(trimmedName) || /^[0-9]/.test(trimmedName)) {
      this.loading = false;
      this.errorMessage = "Subcategory Name should only contain alphabets, numbers, and spaces, and cannot start with a space or number.";
      alert("Please enter a valid name");
      return;
    }

    const AdminId = localStorage.getItem('adminId');

    if (!AdminId) {
      this.loading = false;
      this.errorMessage = "AdminID not found in local storage.";
      return;
    }
    if (this.isAddMode) {
      const newSubcategory: Subcategory = {
        subcategoryName: this.subcategoryName,
        categoryId: this.categoryId,
        createdBy: parseInt(AdminId),
        updatedBy:0,
        updateSubProductStatus: 0,
        subcategoryId: 0,
        categoryName: ""
      };

      this.subCategoryService.addSubcategory(newSubcategory).subscribe(
        (response: any) => {
          this.loading = false;

          if (typeof response === "string") {
            try {
              response = JSON.parse(response);
            } catch (error) {
              this.loading = false;
              this.errorMessage = "Invalid response format.";
              this.snackBar.open(this.errorMessage, 'Close', {
                horizontalPosition: 'center',
                verticalPosition: 'top',
                panelClass: ['snackbar-success']
              });              return;
            }
          }

          if (response?.body?.status !== "success") {
            this.errorMessage = response?.body?.message || "An error occurred.";
            this.snackBar.open(this.errorMessage, 'Close', {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['snackbar-success']
            });
            return;
          }

          this.snackBar.open('Product Brand Added Successfully!', 'Close', {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['snackbar-success']
          });
          this.dialogRef.close(true);
        },
        (error) => {
          this.loading = false;
          console.error("Error adding subcategory:", error);

          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            "An error occurred while adding the Product Brand.";

            this.snackBar.open(this.errorMessage, 'Close', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['snackbar-success']
            });

            this.dialogRef.close(false);
        }
      );

    } else {

      if (
        this.subcategoryName.toLowerCase() === this.data?.subcategoryName.toLowerCase() &&
        this.categoryId === this.data?.categoryId
      ) {
        this.loading = false;
        this.errorMessage = "No changes detected. Please modify the Product Brand before updating.";
        return;
      }

      const updatedSubcategory: Subcategory = {
        subcategoryId: this.data?.subcategoryId ?? 0,
        categoryId: this.categoryId,
        subcategoryName: this.subcategoryName,
        createdBy: 0,
        updatedBy:parseInt(AdminId),
        updateSubProductStatus: this.status,
        categoryName: '',

      };

      this.subCategoryService.updateSubcategory(updatedSubcategory).subscribe(
        (response: any) => {

          if (typeof response === "string") {
            try {
              response = JSON.parse(response);
            } catch (error) {
              this.loading = false;
              this.errorMessage = "Invalid response format.";
              this.snackBar.open(this.errorMessage, 'Close', {
                horizontalPosition: 'center',
                verticalPosition: 'top',
                panelClass: ['snackbar-success'] 
              });              return;
            }
          }
          if (response?.body?.status !== "success") {
            this.loading = false;
            this.errorMessage = response?.body?.message || "An error occurred.";
                     
            return;
          }

          this.snackBar.open('Product Brand Updated Successfully!', 'Close', {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['snackbar-success']
          });
          this.dialogRef.close(true);
        },
        (error) => {
          console.error("Error updating subcategory:", error);

          this.loading = false;
          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            "An error occurred while updating the Product Brand.";

            this.snackBar.open(this.errorMessage, 'Close', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['snackbar-success']
            });
               this.dialogRef.close(false);
        }
      );

    }
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
