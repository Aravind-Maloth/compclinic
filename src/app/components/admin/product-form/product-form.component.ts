import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { Category, CategoryService } from '../../../services/category.service';
import { Subcategory, SubcategoryService } from '../../../services/subcategory.service';
import { Product, ProductService } from '../../../services/product.service';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatListModule,
    MatIconModule,
    MatSelectModule,
    MatOptionModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatCardModule,
  ],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.css'
})
export class ProductFormComponent implements OnInit {
  productForm: FormGroup;
  categories: Category[] = [];
  subcategories: Subcategory[] = [];
  selectedFile: File | null = null;
  isAddMode : boolean = true;
  productId: number=0;

  selectedFileName: string = '';

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private categoryService: CategoryService,
    private subcategoryService: SubcategoryService,
    public dialogRef: MatDialogRef<ProductFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    
    if(this.data){
      console.log("has Data");
      console.log("name of image:"+data?.imageName);
      this.selectedFileName = data?.imageName;
      this.isAddMode = false;
      this.productId = data?.productId
    }
    console.log("No Data"+this.isAddMode);

    this.productForm = this.fb.group({
      productName: [data?.productName || '', Validators.required],
      description: [data?.description || '', Validators.required],
      price: [data?.price || '', [Validators.required, Validators.min(0)]],
      stock: [data?.stock || '', [Validators.required, Validators.min(0)]],
      subcategoryId: [data?.subcategoryId || '', Validators.required],
      createdBy: [data?.createdBy || '', Validators.required],
      updatedBy: [data?.updatedBy || '', Validators.required],
      imageFile: [''],
      imageUrl: [data?.imageUrl || '']
    });
  }

  
// onFileSelected(event: any) {
//   const file = event.target.files[0];
//   if (file) {
//     this.selectedFileName = file.name;
//   }
// }

  ngOnInit(): void {
    // Fetch categories
    this.subcategoryService.getSubcategories().subscribe((data) => {
      this.subcategories = data;
    });

    // Fetch subcategories
   
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.selectedFileName = file.name;
      console.log('Selected File:', file);
    }
  }
  

  // onFileSelected(event: any) {
  //   this.selectedFile = event.target.files[0];
  // }

  saveProduct() {
    console.log("entered into saveProduct() method...");
  
    // Convert DTO into a JSON Blob
    const product : Product= {
      productId:0,
      productName: this.productForm.value.productName,
      description: this.productForm.value.description,
      price: this.productForm.value.price,
      stock: this.productForm.value.stock,
      subcategoryId: this.productForm.value.subcategoryId,
      adminId: 1,
      updateProductStatus:0
    };
    console.log("subcategory Value:"+this.productForm.value.subcategoryId);

    // const formData = new FormData();
    // formData.append('productDTO', new Blob([JSON.stringify(product)], { type: 'application/json' })); // DTO as JSON
    // if (this.selectedFile) {
    //   formData.append('imageFile', this.selectedFile); // File separately
    // }

    const formData = new FormData();
formData.append('productDTO', new Blob([JSON.stringify(product)], { type: 'application/json' }));

if (this.selectedFile) {
  formData.append('imageFile', this.selectedFile);
} else {
  console.warn("No file selected!"); // Debugging
}

// Log FormData keys and values
for (let pair of formData.entries()) {
  console.log(pair[0], pair[1]);
}

  
    if(this.isAddMode){
    this.productService.addProduct(formData).subscribe(() => {
      alert("Product Added Successfully..");
      this.dialogRef.close(true);
    }, error => {
      console.error("Error:", error);
    });
  } else {
    this.productService.updateProduct(this.productId,formData).subscribe(() => {
      this.dialogRef.close(true);
    }, error => {
      console.error("Error:", error);
    });
  }
  }

  closeDialog() {
    this.dialogRef.close();
  }
}

