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
    console.log('Received category data:', data);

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
    //    const currentValue = (event.target as HTMLInputElement).value + inputChar;

    // Prevent special characters
    if (!/^[a-zA-Z0-9 ]$/.test(inputChar)) {
      event.preventDefault();
      return;
    }

    // Prevent spaces at the beginning
    if (this.subcategoryName.length === 0 && inputChar === ' ') {
      event.preventDefault();
      return;
    }
     // Trim leading spaces dynamically
     setTimeout(() => {
      this.subcategoryName = this.subcategoryName.trimStart();
  }, 0);

  }

  loadCategories() {
    this.loading = true;
    console.log('Entered into load categories');
    this.categoryService.getActiveCategories().subscribe(
      (data) => {
        this.loading = false;
        console.log('Response:' + data);
        this.categories = data;
        console.log('Categories Data:' + this.categories);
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
    this.errorMessage = ""; // Clear any previous error messages
    console.log("subcategoryName:", this.subcategoryName);
    console.log("categoryId:", this.categoryId);

    this.errorMessage = ''; // Clear previous error messages

    if (this.categoryId === 0) {
      this.loading = false;
      this.errorMessage = 'Select a Category';
      return;
    }

    // Trim the input
    this.subcategoryName = this.subcategoryName.trim();

    // Check if Subcategory Name is Empty
    if (!this.subcategoryName) {
      this.loading = false;
      this.errorMessage = "Subcategory Name should not be empty";
      return;
    }

    // Validate Name Format
    let trimmedName = this.subcategoryName.toLowerCase();

    if (!/^[a-zA-Z][a-zA-Z0-9 ]*$/.test(trimmedName) || /^[0-9]/.test(trimmedName)) {
      this.loading = false;
      this.errorMessage = "Subcategory Name should only contain alphabets, numbers, and spaces, and cannot start with a space or number.";
      alert("Please enter a valid name");
      return;
    }

    const AdminId = localStorage.getItem('adminId');

    // Check if doctorId exists
    if (!AdminId) {
      this.loading = false;
      this.errorMessage = "AdminID not found in local storage.";
      return;
    }
    if (this.isAddMode) {
      console.log("Adding new subcategory...");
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
          console.log("Response from API:", response);

          // Check if response is a string and parse it
          if (typeof response === "string") {
            try {
              response = JSON.parse(response);
            } catch (error) {
              this.loading = false;
              this.errorMessage = "Invalid response format.";
              this.snackBar.open(this.errorMessage, 'Close', {
                // Auto close after 3 sec
                horizontalPosition: 'center', // Center horizontally
                verticalPosition: 'top', // Center vertically
                panelClass: ['snackbar-success'] // Custom styling (Optional)
              });              return;
            }
          }

          // Check if the response structure is correct
          if (response?.body?.status !== "success") {
            this.errorMessage = response?.body?.message || "An error occurred.";
            this.snackBar.open(this.errorMessage, 'Close', {
              duration: 3000, // Auto close after 3 sec
              horizontalPosition: 'center', // Center horizontally
              verticalPosition: 'top', // Center vertically
              panelClass: ['snackbar-success'] // Custom styling (Optional)
            });
            return;
          }

          this.snackBar.open('Product Brand Added Successfully!', 'Close', {
            duration: 3000, // Auto close after 3 sec
            horizontalPosition: 'center', // Center horizontally
            verticalPosition: 'top', // Center vertically
            panelClass: ['snackbar-success'] // Custom styling (Optional)
          });
          this.dialogRef.close(true);
        },
        (error) => {
          this.loading = false;
          console.error("Error adding subcategory:", error);

          // Extract error message properly
          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            "An error occurred while adding the Product Brand.";

            this.snackBar.open(this.errorMessage, 'Close', {
              // Auto close after 3 sec
              horizontalPosition: 'center', // Center horizontally
              verticalPosition: 'top', // Center vertically
              panelClass: ['snackbar-success'] // Custom styling (Optional)
            });

            this.dialogRef.close(false);
        }
      );


    } else {
      console.log("Updating existing subcategory...");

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
          console.log("Response from API:", response);

          // Check if response is a string and parse it
          if (typeof response === "string") {
            try {
              response = JSON.parse(response);
            } catch (error) {
              this.loading = false;
              this.errorMessage = "Invalid response format.";
              this.snackBar.open(this.errorMessage, 'Close', {
               // Auto close after 3 sec
                horizontalPosition: 'center', // Center horizontally
                verticalPosition: 'top', // Center vertically
                panelClass: ['snackbar-success'] // Custom styling (Optional)
              });              return;
            }
          }

          // Check if the response structure is correct
          if (response?.body?.status !== "success") {
            this.loading = false;
            this.errorMessage = response?.body?.message || "An error occurred.";
            // this.snackBar.open(this.errorMessage, 'Close', {
            //   duration: 3000, // Auto close after 3 sec
            //   horizontalPosition: 'center', // Center horizontally
            //   verticalPosition: 'top', // Center vertically
            //   panelClass: ['snackbar-success'] // Custom styling (Optional)
            // });            
            return;
          }

          this.snackBar.open('Product Brand Updated Successfully!', 'Close', {
            duration: 3000, // Auto close after 3 sec
            horizontalPosition: 'center', // Center horizontally
            verticalPosition: 'top', // Center vertically
            panelClass: ['snackbar-success'] // Custom styling (Optional)
          });
          this.dialogRef.close(true);
        },
        (error) => {
          console.error("Error updating subcategory:", error);

          // Extract error message properly
          this.loading = false;
          this.errorMessage =
            error?.error?.message ||
            error?.message ||
            "An error occurred while updating the Product Brand.";

            this.snackBar.open(this.errorMessage, 'Close', {
             // Auto close after 3 sec
              horizontalPosition: 'center', // Center horizontally
              verticalPosition: 'top', // Center vertically
              panelClass: ['snackbar-success'] // Custom styling (Optional)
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
