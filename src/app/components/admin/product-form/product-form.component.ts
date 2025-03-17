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
  errorMessage: string ="";
  selectedFileName: string = '';
  categoryId: number=0;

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
      console.log("subcategoryId value:"+data?.subcategoryId);
      this.getCategoryId(data?.subcategoryId);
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

  ngOnInit(): void {
    // Fetch categories
    /*this.subcategoryService.getSubcategories().subscribe((data) => {
      this.subcategories = data;
    });*/

    this.loadCategories();
    this.productForm.get('subcategoryId')?.disable();
  }

  onCategoryChange(categoryId: number) {
    this.categoryId = categoryId;

    if (categoryId) {
      this.productForm.get('subcategoryId')?.enable(); // Enable subcategory dropdown
      this.loadSubcategories(categoryId);
    } else {
      this.productForm.get('subcategoryId')?.disable(); // Keep it disabled if no category selected
      this.subcategories = []; // Clear subcategories
    }
  }

  loadCategories() {
    console.log("Entered into load categories")
    this.categoryService.getActiveCategories().subscribe(
      (data) => {
        console.log("Response:"+data);
        this.categories = data;
        console.log("Categories Data:"+this.categories);
      },
      (error) => {
        console.error('Error fetching categories', error);
      }
    );
  }

  getCategoryId(subcategoryId: number) {
    this.subcategoryService.getSubcategory(subcategoryId).subscribe(
      (data) => {
        console.log("categoryId value:", data.categoryId);
        this.categoryId = data.categoryId ?? 0;

        // ✅ Update the form with the correct categoryId
        this.productForm.patchValue({ categoryId: this.categoryId });

        // ✅ Find the categoryName based on the selected categoryId
        const selectedCategory = this.categories.find(category => category.categoryId === this.categoryId);
        console.log("Category Name:", selectedCategory?.categoryName);
      },
      (error) => {
        console.error("Error fetching categoryId:", error);
      }
    );
  }


  loadSubcategories(categoryId: number){
    this.subcategoryService.getActiveSubCategories(categoryId).subscribe((data) => {
      this.subcategories = data;
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.selectedFileName = file.name;
      console.log('Selected File:', file);
    }
  }

  saveProduct() {
    console.log("entered into saveProduct() method...");

    const description = this.productForm.value.description.trim();
    const productName = this.productForm.value.productName.trim();

    // Validate category name (should not be empty)
    if (!productName) {
        this.errorMessage = "Product Name should not be empty";
        return;
    }

    // Ensure category name does not start with a special character
    if (/^[^a-zA-Z0-9]/.test(productName)) {
        this.errorMessage = "Product Name should not start with a special character";
        return;
    }

    if (/^\d/.test(productName)) {
      this.errorMessage = "Product Name should not start with a number";
      return;
  }
    // Ensure category name does not contain only numbers
    if (/^\d+$/.test(productName)) {
        this.errorMessage = "Product Name should not contain only numbers";
        return;
    }

    // Ensure category name does not contain special characters
    if (!/^[a-zA-Z0-9 ]+$/.test(productName)) {
        this.errorMessage = "Product Name should not contain special characters";
        return;
    }


   // Check if description starts with a special character
   if (/^[^a-zA-Z0-9]/.test(description)) {
    this.errorMessage = "Product Description should not start with a special character";
    return;
  }

  // Check if description contains only numbers and symbols
  if (/^[^a-zA-Z]*$/.test(description)) {
    this.errorMessage = "Product Description should contain at least one letter";
    return;
  }

  if (this.productForm.value.price === "" || this.productForm.value.price == null) {
    this.errorMessage = "Price should not be empty";
    return;
}

if (this.productForm.value.stock === "" || this.productForm.value.stock == null) {
    this.errorMessage = "Stock should not be empty";
    return;
}

    // Ensure price is a positive number
    if (!/^\d+(\.\d+)?$/.test(this.productForm.value.price) || this.productForm.value.price <= 0) {
        this.errorMessage = "Price should be a positive number";
        return;
    }

    // Convert stock to an integer for proper comparison
    const stockValue = parseInt(this.productForm.value.stock, 10);

    // Ensure stock is a positive integer (whole number)
    // if (!/^\d+$/.test(this.productForm.value.stock) || this.productForm.value.stock <= 0) {
    //     this.errorMessage = "Stock should be a positive integer";
    //     return;
    // }

      // Ensure stock is a non-negative integer (zero or positive)
      if (!/^\d+$/.test(this.productForm.value.stock) || stockValue < 0) {
        this.errorMessage = "Stock should be zero or a positive integer";
        return;
    }






    if(this.productForm.value.subcategoryId==""){
      this.errorMessage = "Select SubCategory";
      return;
    }

    this.errorMessage="";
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

