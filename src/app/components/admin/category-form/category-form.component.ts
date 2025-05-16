import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormsModule } from '@angular/forms';  // ✅ Import FormsModule
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { ApiResponse, Category, CategoryService } from '../../../services/category.service';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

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
    MatProgressSpinnerModule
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
  messageStatus: string = "";  // Add this property
  loading: boolean = false;

  constructor(
    private categoryService: CategoryService,
    private snackBar: MatSnackBar,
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
      this.loading = false;
      this.errorMessage = "No changes detected. Modify the name to update.";
    } else {
      this.loading = false;
      this.errorMessage = ""; // ✅ Clear error message when changes are made
    }
  }


  saveCategory() {
  this.loading = true;
    console.log("Saving category...");

    this.categoryName = this.categoryName?.trim();

    if (!this.categoryName) {
      this.loading = false;
      this.errorMessage = "Category Name should not be empty";
      return;
    }

    if (/^[^a-zA-Z0-9]/.test(this.categoryName)) {
      this.loading = false;
      this.errorMessage = "Category Name should not start with a special character";
      return;
    }

    if (/^\d+$/.test(this.categoryName)) {
      this.loading = false;
      this.errorMessage = "Category Name should not contain only numbers";
      return;
    }

    if (!/^[a-zA-Z0-9 ]+$/.test(this.categoryName)) {
      this.loading = false;
      this.errorMessage = "Category Name should not contain special characters";
      return;
    }

    if (/^[^a-zA-Z0-9]+$/.test(this.categoryName)) {
      this.loading = false;
      this.errorMessage = "Category Name should not contain only special characters";
      return;
    }

    if (!this.isAddMode && !this.hasChanges) {
      this.loading = false;
      this.errorMessage = "No changes detected. Modify the name to update.";
      return;
    }


  if (!this.isAddMode && !this.hasChanges) {
    this.loading = false;
    this.errorMessage = "No changes detected. Modify the name to update.";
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
      console.log("Adding new category...");

      const newCategory: Category = {
        categoryName: this.categoryName,
        createdBy: parseInt(AdminId),
        status: 0
      };

      this.categoryService.addCategory(newCategory).subscribe(
        (response: string) => {
          console.log("Raw API Response:", response);
          this.loading = false;
          try {
            const parsedResponse = JSON.parse(response); // Convert string to JSON

            if (parsedResponse.body && parsedResponse.body.message) {
              this.errorMessage = parsedResponse.body.message;
              this.messageStatus = parsedResponse.body.status; // Capture success/error status
              if (this.messageStatus === "success") {
                this.snackBar.open('Product Type Added Successfully!', 'Close', {
                  duration: 3000, // Auto close after 3 sec
                  horizontalPosition: 'center', // Center horizontally
                  verticalPosition: 'top', // Center vertically
                  panelClass: ['snackbar-success'] // Custom styling (Optional)
                });
                 // Show success message
                this.dialogRef.close(true);
              }
            } else {
              this.loading = false;
              this.errorMessage = "Unexpected response format.";
              this.messageStatus = "error";
            }
          } catch (error) {
            this.loading = false;
            console.error("Error parsing response:", error);
            this.errorMessage = "An error occurred while processing the response.";
            this.messageStatus = "error";
          }
        },
        (error) => {
          this.loading = false;
          this.loading = false;
          console.error("Error saving category:", error);
          this.errorMessage = "An error occurred while saving the category.";
          this.messageStatus = "error";
        }
      );

    } else {
      console.log("Updating category...");

      const updatedCategory: Category = {
        categoryId: this.data?.categoryId,
        categoryName: this.categoryName,
        // createdBy: parseInt(doctorId),
        updatedBy:parseInt(AdminId),
        status: this.status
      };
      console.log("created By : ",parseInt(AdminId));
      // this.categoryService.updateCategory(updatedCategory).subscribe(() => {
      //   this.snackBar.open('Product Category Updated Successfully!', 'Close', {
      //     duration: 3000, // Auto close after 3 sec
      //     horizontalPosition: 'center', // Center horizontally
      //     verticalPosition: 'top', // Center vertically
      //     panelClass: ['snackbar-success'] // Custom styling (Optional)
      //   });
      //           this.dialogRef.close(true);
      // }, error => {
      //   console.error("Error updating category:", error);
      //   this.errorMessage = "An error occurred while updating the category.";
      // });

      this.categoryService.updateCategory(updatedCategory).subscribe(
        (response: string) => {
          console.log("Raw API Response:", response);
          this.loading = false;
          try {
            const parsedResponse = JSON.parse(response); // Convert string to JSON

            if (parsedResponse.body && parsedResponse.body.message) {
              this.errorMessage = parsedResponse.body.message;
              this.messageStatus = parsedResponse.body.status; // Capture success/error status

              if (this.messageStatus === "success") {
                this.snackBar.open('Product Category Updated Successfully!', 'Close', {
                  duration: 3000, // Auto close after 3 sec
                  horizontalPosition: 'center', // Center horizontally
                  verticalPosition: 'top', // Center vertically
                  panelClass: ['snackbar-success'] // Custom styling (Optional)
                });

                this.dialogRef.close(true); // Close dialog on success
              }
            } else {
              this.loading = false;
              this.errorMessage = "Unexpected response format.";
              this.messageStatus = "error";
            }
          } catch (error) {
            this.loading = false;
            console.error("Error parsing response:", error);
            this.errorMessage = "An error occurred while processing the response.";
            this.messageStatus = "error";
          }
        },
        (error) => {
          this.loading = false;
          console.error("Error updating category:", error);
          this.errorMessage = "An error occurred while updating the category.";
          this.messageStatus = "error";
        }
      );


    }
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
