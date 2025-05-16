import { Component, Inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ServiceCategory, ServiceCategoryService } from '../../../services/serviceCategory.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { StorageService } from '../../../services/StorageService.service';
import { ProductFormComponent } from '../product-form/product-form.component';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-service-category',
  templateUrl: './service-category.component.html',
  styleUrls: ['./service-category.component.css'],
  standalone: true,
  imports: [FormsModule, MatIconModule,HttpClientModule, CommonModule,MatFormFieldModule,MatInputModule],
})
export class ServiceCategoryComponent implements OnInit {
  // Form fields
  serviceCatName: string = '';
  serviceCatImage: string = '';
  description: string = '';
  selectedFileName: string = '';
  selectedFile: File | null = null;
  serviceCategories: ServiceCategory| null = null;

  // State management
  errorMessage: string | undefined;
  isLoading: boolean = false;
  isAddMode: boolean = true;


  constructor(private serviceCategoryService: ServiceCategoryService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private storage: StorageService,
    public dialogRef: MatDialogRef<ProductFormComponent>,

 @Inject(MAT_DIALOG_DATA) public data: any) {
  console.log("data:"+data);
    if (this.data) {
      this.isAddMode=false;
      console.log("data:"+JSON.stringify(data));

      this.serviceCatName= data.serviceCatName;
      this.description = data.description;
      this.serviceCatImage = data.serviceCatImage;

  }
}
  ngOnInit(): void {
    // var id = this.storage.get('serviceCategoryId');
    // console.log(id);
    // if(id){
    //   var scid = JSON.parse(id);
    //   if(scid!=0){
    //     console.log(scid.id);

    //     this.getById(scid.id);
    //   }
    // }
  }

  getById(id:number){
    this.serviceCategoryService.getById(id).subscribe((result)=>{
      if(result){
        this.serviceCategories= result;
        console.log(this.serviceCategories);

      }
    });
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    const maxSize = 1 * 1024 * 1024; // 1MB

    if (file) {
      if (file.size > maxSize) {
        this.isLoading = false;
        this.errorMessage = 'File size exceeds 1 MB. Please select a smaller file.';
        event.target.value = '';
        this.selectedFileName = '';
        this.selectedFile = null;
        return;
      }

      // Check file type
      const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        this.isLoading =false;
        this.errorMessage = 'Only PNG, JPG, and JPEG files are allowed.';
        event.target.value = '';
        this.selectedFileName = '';
        this.selectedFile = null;
        return;
      }

      this.selectedFileName = file.name;
      this.selectedFile = file;
      this.errorMessage = undefined;
    }
  }

  removeImage(): void {
    this.serviceCatImage = '';
    this.selectedFile = null;
    this.selectedFileName = '';
  
  }

  addService() {
    this.errorMessage = '';

     const serviceNmae = this.serviceCatName.trim();

     if (!serviceNmae) {
      this.isLoading =false;
      this.errorMessage = 'Product Name should not be empty';
      return;
    }

    if (/^[^a-zA-Z0-9]/.test(serviceNmae)) {
      this.isLoading =false;
      this.errorMessage =
        'Product Name should not start with a special character';
      return;
    }

    if (/^\d/.test(serviceNmae)) {
      this.isLoading =false;
      this.errorMessage = 'Product Name should not start with a number';
      return;
    }

    if (/^\d+$/.test(serviceNmae)) {
      this.isLoading =false;
      this.errorMessage = 'Product Name should not contain only numbers';
      return;
    }

    if (!/^[a-zA-Z0-9 ]+$/.test(serviceNmae)) {
      this.isLoading =false;
      this.errorMessage = 'Product Name should not contain special characters';
      return;
    }

    if (!this.serviceCatName || this.serviceCatName.trim().length < 3) {
      this.isLoading =false;
      this.errorMessage = 'Service Category Name is required and must be at least 3 characters long.';
      return;
    }

    // Validate description length
    if (this.description && this.description.length > 500) {
      this.isLoading =false;
      this.errorMessage = 'Description must not exceed 500 characters.';
      return;
    }

    // Validate file upload (if provided)
    if (this.selectedFile) {
      const allowedExtensions = ['image/png', 'image/jpeg', 'image/jpg'];
      if (!allowedExtensions.includes(this.selectedFile.type)) {
        this.isLoading =false;
        this.errorMessage = 'Invalid file format. Only PNG, JPG, and JPEG are allowed.';
        return;
      }
      if (this.selectedFile.size > 1 * 1024 * 1024) { // 1MB limit
        this.isLoading =false;
        this.errorMessage = 'File size exceeds 1MB limit.';
        return;
      }
    }


    if (this.isAddMode && !this.selectedFile) {
      this.isLoading =false;
      this.errorMessage = 'Please select an image file to add a new service category.';
      return;
    }



    this.isLoading = true;

    const serviceCategory: ServiceCategory = {
      serviceCatName: this.serviceCatName.trim(),
      description: this.description?.trim() || '',
      updatedBy: localStorage.getItem('adminId'),
      createdBy: localStorage.getItem('adminId'),
      id: 0
    };
    console.log(this.description);
    console.log('updated by '+serviceCategory.updatedBy);
    if (!this.data) {
      console.log("add..");
      this.serviceCategoryService.createServiceCategory(serviceCategory, this.selectedFile)
        .subscribe(
          (data) => {
            this.isAddMode = true;
            this.isLoading = false;
            console.log(data);
            const responseMessage = typeof data === 'string' ? data : data.body.message;

            if (
              responseMessage &&
              (responseMessage.includes('already exists') || responseMessage.includes('Product already exists'))
            ) {
              this.snackBar.open(responseMessage, 'Close', {
                horizontalPosition: 'center',
                verticalPosition: 'top',
                panelClass: ['snackbar-error']
              });
              this.dialogRef.close(true);
            } else {
              this.snackBar.open('Service Category Added Successfully!', 'Close', {
                duration: 3000,
                horizontalPosition: 'center',
                verticalPosition: 'top',
                panelClass: ['snackbar-success']
              });
              this.dialogRef.close(true);
            }
          },(error) => {
            this.isLoading = false;
            console.log("error");
            const errorMessage = error?.error?.text;
            console.log(errorMessage);
            if(errorMessage === 'Product already exists'){
              this.isLoading =false;
              console.log("if");
              this.snackBar.open('Product already exists!', 'Close', {
               // Auto close after 3 sec
                horizontalPosition: 'center', // Center horizontally
                verticalPosition: 'top', // Center vertically
                panelClass: ['snackbar-success'] // Custom styling (Optional)
              });
            } else {
              console.log("else");
               this.snackBar.open(errorMessage, 'Close', {
                // Auto close after 3 sec
                horizontalPosition: 'center', // Center horizontally
                verticalPosition: 'top', // Center vertically
                panelClass: ['snackbar-success'] // Custom styling (Optional)
              });
              this.dialogRef.close(true);
          }
          }
        );
    } else {
      console.log("edit..");
      this.serviceCategoryService.updateCategory(this.data.id,serviceCategory,this.selectedFile).subscribe(

        (response) => {

          this.isLoading = false;
          console.log("update response : "+response);
          const responseMessage = typeof response === 'string' ? response : response.body.message;

          if (
            responseMessage &&
            (responseMessage.includes('already exists') || responseMessage.includes('Product already exists'))
          ) {
            this.snackBar.open(responseMessage, 'Close', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['snackbar-error']
            });
            this.dialogRef.close(true);
          } else {
            this.snackBar.open('Service Category updated Successfully!', 'Close', {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['snackbar-success']
            });
            this.dialogRef.close(true);
          }
        },
        (error) => {
          this.isLoading = false;
          console.log("error");
          const errorMessage = error?.error?.text;
          console.log(errorMessage);
          if(errorMessage === 'Product already exists'){
            console.log("if");
            this.snackBar.open('Product  Already Exist !', 'Close', {
             // Auto close after 3 sec
              horizontalPosition: 'center', // Center horizontally
              verticalPosition: 'top', // Center vertically
              panelClass: ['snackbar-success'] // Custom styling (Optional)
            });
          } else {
            console.log("else");
            //  alert(errorMessage);
            this.snackBar.open('Product  Updated Successfully!', 'Close', {
              duration: 3000, // Auto close after 3 sec
              horizontalPosition: 'center', // Center horizontally
              verticalPosition: 'top', // Center vertically
              panelClass: ['snackbar-success'] // Custom styling (Optional)
            });            this.dialogRef.close(true);
        }
        }

      );
    }

  }

  closeDialog() {
    this.dialogRef.close();
  }

  // // Snackbar popup function
  // showSnackbar(message: string, type: 'success' | 'error') {
  //   this.snackBar.open('Product Category Updated Successfully!', 'Close', {
  //     duration: 3000, // Auto close in 3 sec
  //     horizontalPosition: 'center', // Center horizontally
  //     verticalPosition: 'top', // Center vertically
  //     panelClass: ['snackbar-success'] // Custom styling (Optional)
  //   });
  // }

  // private resetForm() {
  //   this.serviceCatName = '';
  //   this.description = '';
  //   this.selectedFileName = '';
  //   this.selectedFile = null;
  //   this.errorMessage = undefined;
  //   this.isLoading = false;
  // }

}
