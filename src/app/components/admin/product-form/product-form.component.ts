import { Text } from './../../../../../node_modules/parse5-sax-parser/dist/index.d';
import { Component, Inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { Category, CategoryService } from '../../../services/category.service';
import {
  Subcategory,
  SubcategoryService,
} from '../../../services/subcategory.service';
import { Product, ProductService } from '../../../services/product.service';
import { MatCardModule } from '@angular/material/card';
import { map, Observable } from 'rxjs';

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
  styleUrl: './product-form.component.css',
})
export class ProductFormComponent implements OnInit {
  productForm: FormGroup;
  categories: Category[] = [];
  subcategories: Subcategory[] = [];
  selectedFile: File | null = null;
  isAddMode: boolean = true;
  productId: number = 0;
  errorMessage: string = '';
  selectedFileName: string = '';
  categoryId: number = 0;
  categoryName :string ="";
  productData: Product[] = [];
  filename: string = '';
  subcategoryid:number = 0;
  subcategoryName :string ='';

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private categoryService: CategoryService,
    private subcategoryService: SubcategoryService,
    public dialogRef: MatDialogRef<ProductFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    if (this.data) {
      console.log('has Data');
      console.log('name of image:' + data?.imageName);
      this.selectedFileName = data?.imageName;
      this.isAddMode = false;
      this.productId = data?.productId;
      console.log('subcategoryId value:' + data?.subcategoryId);
      this.getCategoryId(data?.subcategoryId);
    }
    console.log('No Data' + this.isAddMode);

    this.productForm = this.fb.group({
      productName: [data?.productName || '', Validators.required],
      description: [data?.description || '', Validators.required],
      price: [data?.price || '', [Validators.required, Validators.min(0)]],
      stock: [data?.stock || '', [Validators.required, Validators.min(0)]],
      subcategoryId: [data?.subcategoryId, Validators.required],
      categoryId:[[0], Validators.required],
      createdBy: [data?.createdBy || ''],
      updatedBy: [data?.updatedBy || ''],
      imageFile: [''],
      imageUrl: [data?.imageUrl || ''],
    });

    this.loadSubcategories(this.categoryId);
  }

  ngOnInit(): void {
    this.loadCategories();
    this.productForm.get('subcategoryId')?.disable();
  }

  onCategoryChange(event:any) {
    let categoryId = parseInt(
      (event.value ?? '') == '' ? '0' : event.value
    );
    console.log(categoryId);

    this.categoryId = categoryId;
    if (categoryId) {
      this.loadSubcategories(categoryId);
      this.productForm.get('subcategoryId')?.enable(); // Enable subcategory dropdown
    } else {
      this.subcategories = []; // Clear subcategories
      this.productForm.get('subcategoryId')?.disable(); // Keep it disabled if no category selected
    }
  }

  loadCategories() {
    console.log('Entered into load categories');
    this.categoryService.getActiveCategories().subscribe(
      (data) => {
        console.log('Response:' + data);
        this.categories = data;
        console.log('Categories Data:' + this.categories);
      },
      (error) => {
        console.error('Error fetching categories', error);
      }
    );
  }

  getCategoryId(subcategoryId: number) {
    this.subcategoryService.getSubcategory(subcategoryId).subscribe(
      (data) => {
        console.log(data);
        console.log('categoryId value:', data.categoryId);
        this.categoryId = data.categoryId ?? 0;
        this.categoryName = data.categoryName;
        console.log(this.categoryName);
        console.log(this.categoryId);
        this.subcategoryid = data.subcategoryId;
        this.subcategoryName = data.subcategoryName;

        console.log("subcategoryid value: "+this.subcategoryid);
        console.log("subcategoryName value: "+this.subcategoryName);

        // ✅ Update the form with the correct categoryId
        this.productForm.patchValue({ categoryId: this.categoryId});
        this.productForm.patchValue({ subcategoryId: this.subcategoryid});

        // ✅ Find the categoryName based on the selected categoryId
        const selectedCategory = this.categories.find(
          (category) => category.categoryId === this.categoryId
        );
        console.log('Category Name:', selectedCategory?.categoryId);
        console.log('Category Name:', selectedCategory?.categoryName);
        this.loadSubcategories(selectedCategory?.categoryId!);
      },
      (error) => {
        console.error('Error fetching categoryId:', error);
      }
    );
  }

  loadSubcategories(categoryId: number) {
    this.subcategoryService
      .getActiveSubCategories(categoryId)
      .subscribe((data) => {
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
    console.log('entered into saveProduct() method...');

    if (this.productForm.value.productName == '') {
      this.errorMessage = 'Product Name should not be Empty';
      return;
    }

    if (this.productForm.value.description == '') {
      this.errorMessage = 'Product Description should not be Empty';
      return;
    }

    if (this.productForm.value.price == '') {
      this.errorMessage = 'Price should not be Empty';
      return;
    }

    if (this.productForm.value.price < 0) {
      this.errorMessage = 'Price should not be less than 0';
      return;
    }

    if (this.productForm.value.stock == '') {
      this.errorMessage = 'stock should not be Empty';
      return;
    }

    if (this.productForm.value.stock < 0) {
      this.errorMessage = 'stock should not be less than 0';
      return;
    }

    if (this.productForm.value.subcategoryId == '') {
      this.errorMessage = 'Select SubCategory';
      return;
    }

    this.errorMessage = '';
    const product: Product = {
      productId: 0,
      productName: this.productForm.value.productName,
      description: this.productForm.value.description,
      price: this.productForm.value.price,
      stock: this.productForm.value.stock,
      subcategoryId: this.productForm.value.subcategoryId,
      categoryId:this.productForm.value.categoryId,
      adminId: 1,
      updateProductStatus: 0,
      productImage: this.selectedFile?.name ? this.selectedFile.name : '',
      imageName:this.selectedFile?.name ? this.selectedFile.name : '',
    };
    console.log('subcategory Value:' + this.productForm.value.subcategoryId);

    const formData = new FormData();
    formData.append(
      'productDTO',
      new Blob([JSON.stringify(product)], { type: 'application/json' })
    );

    this.filename = this.selectedFile?.name ? this.selectedFile.name : '';
    console.log(this.filename);

    if (this.selectedFile) {
      if (
        this.filename.toLocaleLowerCase().includes('.jpeg') ||
        this.filename.toLocaleLowerCase().includes('.png')
      ) {
        formData.append('imageFile', this.selectedFile);
      } else {
        this.errorMessage = 'please upload on JPEG or PNG file';
        // alert('please upload on JPEG or PNG file');
        return;
      }
    } else {
      console.warn('No file selected!'); // Debugging
    }

    // Log FormData keys and values
    for (let pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }

    if (this.isAddMode) {
      const searchTerm = this.productForm
        .get('productName')
        ?.value.toLowerCase();
      this.getProductByName(searchTerm).subscribe((prds) => {
        console.log('Products:', prds);
        if (prds == null || prds.length === 0) {
          this.productService.addProduct(formData).subscribe(
            () => {
              alert('Product Added Successfully..');
              this.dialogRef.close(true);
            },
            (error) => {
              console.error('Error:', error);
            }
          );
        } else {
          // Product already exists
          alert('Product Already Existing..');
          this.dialogRef.close(true);
        }
      });
    } else {
      this.productService.updateProduct(this.productId, formData).subscribe(
        () => {
          this.dialogRef.close(true);
        },
        (error) => {
          console.error('Error:', error);
        }
      );
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }

  getProductByName(pname: string): Observable<Product[]> {
    return this.productService.getProducts().pipe(
      map((result) => {
        return result.filter((x) =>
          x.productName.toLowerCase().includes(pname.toLowerCase())
        );
      })
    );
  }
}
