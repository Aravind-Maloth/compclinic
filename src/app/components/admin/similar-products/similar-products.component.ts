import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { Category, CategoryService } from '../../../services/category.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { Subcategory, SubcategoryService } from '../../../services/subcategory.service';
import { Product, ProductService } from '../../../services/product.service';
import { SimilarProducts, SimilarproductsService } from '../../../services/similarproducts.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-similar-products',
  imports: [FormsModule,
            CommonModule,
            MatFormFieldModule,
            MatSelectModule,
            MatInputModule,
            MatCheckboxModule,
            MatButtonModule
  ],
  templateUrl: './similar-products.component.html',
  styleUrl: './similar-products.component.css'
})

export class SimilarProductsComponent implements OnInit{

@ViewChild('productTypeField') productTypeField!: NgModel;
  productTypes: Category[] = [];
  productBrands: Subcategory[] = [];
  productNames: Product[] = [];
  similarProductList: Product[] = [];

  response:any;
  selectedType : any;
  selectedBrand:any;
  selectedProductName : any;
  selectedCheckboxes: any[] = [];

  validationError = false;
  fieldErrors = {
    productType: false,
    productBrand: false,
    productName: false,
  };

  constructor(private service: CategoryService,
              private  subcategoryService: SubcategoryService,
              private productService: ProductService,
              private similarProductsservice: SimilarproductsService,
              private snackBar: MatSnackBar
  ){}

  ngOnInit(){
    this.loadCategories();


  }
  onProductTypeChange() {

  }

  onProductBrandChange() {
    this.selectedProductName = '';
    this.productNames = [];
  }

  onCheckboxChange(event: MatCheckboxChange) {
    console.log("value:"+event.source.value)
    const value = +event.source.value; // correct way to get the value
    if (event.checked) {
      if (!this.selectedCheckboxes.includes(value)) {
        this.selectedCheckboxes.push(value);
      }
    } else {
      const index = this.selectedCheckboxes.indexOf(value);
      if (index > -1) {
        this.selectedCheckboxes.splice(index, 1);
      }
    }
    console.log("checkBoxes:"+this.selectedCheckboxes)
  }

  onSave() {

const controls: any = document.querySelectorAll('mat-select');
controls.forEach((control: any) => control.focus()); // hack to trigger touched

    this.fieldErrors = {
      productType: false,
      productBrand: false,
      productName: false,
    };
    this.validationError = false;

    // Field-level validation
    let isValid = true;

    if (!this.selectedType) {
      this.fieldErrors.productType = true;
      isValid = false;
    }

    if (!this.selectedBrand) {
      this.fieldErrors.productBrand = true;
      isValid = false;
    }

    if (!this.selectedProductName) {
      this.fieldErrors.productName = true;
      isValid = false;
    }

    if (this.selectedCheckboxes.length === 0) {
      this.validationError = true;
      isValid = false;
    }

    if (!isValid) {
      this.snackBar.open('Please fill all required fields.', 'Close', {

        horizontalPosition: 'center',
        verticalPosition: 'top',
      });
      return; // Stop execution if invalid
    }
    const adminId = localStorage.getItem('adminId') ;
    // if (!this.selectedType || !this.selectedBrand || !this.selectedProductName || this.selectedCheckboxes.length === 0) {
    //   this.validationError = true;
    // } else {
    //   this.validationError = false;

      const similarproducts: SimilarProducts = {
        productId: this.selectedProductName,
        similarProductIds : this.selectedCheckboxes,
        createdBy: parseInt(adminId ?? '0'),

      };

      this.similarProductsservice.addSimilarProducts(similarproducts).subscribe(
        (data) => {
          console.log('Response:' + data);
          this.snackBar.open('Similar products saved successfully!', 'Close', {
            duration: 5000,
            horizontalPosition: 'center',
             verticalPosition: 'top',
          });
          location.reload()
          this.onCancel();
          this.response = data
        },
        (error) => {
          this.snackBar.open('Failed to save similar products. Try again.', 'Close', {

            horizontalPosition: 'center',
            verticalPosition: 'top',
          });
          console.error('Error fetching categories', error);
        }
      )
  // }
  }

  onCancel() {
    // reset fields
    this.selectedType = '';
    this.selectedBrand = '';
    this.selectedProductName = '';
    this.selectedCheckboxes = [];
    this.productBrands = [];
    this.productNames = [];
    this.similarProductList = [];
    this.validationError = false;

    // reset field-level validation flags
    this.fieldErrors = {
      productType: false,
      productBrand: false,
      productName: false,
    };

    // reset touched states visually (for mat-selects)
    const selects = document.querySelectorAll('mat-select');
    selects.forEach((select: any) => {
      const control = select.__ngContext__?.find?.((ctx: any) => ctx?.touched !== undefined);
      if (control) {
        control.touched = false;
      }
    });

    this.productTypeField.control.markAsPristine();
  this.productTypeField.control.markAsUntouched();
  this.productTypeField.control.updateValueAndValidity();
  }

  loadCategories() {
    console.log('Entered into load categories');
    this.service.getActiveCategories().subscribe(
      (data) => {
        console.log('Response:' + data);
        this.productTypes = data;
        console.log('Categories Data:' + this.productTypes);
      },
      (error) => {
        console.error('Error fetching categories', error);
      }
    );

  }

  loadSubcategories() {
    this.selectedCheckboxes=[];
    if(this.selectedType !=='' && this.selectedType !== 0){}
    this.subcategoryService
      .getActiveSubCategories(this.selectedType)
      .subscribe((data) => {
        this.productBrands = data;
      });


    }

    loadProducts() {
      this.productNames=[];
      if(this.selectedBrand !== '' && this.selectedBrand !== 0){}
      this.productService
        .getActiveProductBySubCategoryId(this.selectedBrand)
        .subscribe((data) => {
          console.log("data:"+data)
          this.productNames = data;
        });


      }

      loadSimilarProducts() {
        if (this.selectedProductName !== 0 && this.selectedProductName !== '') {
          this.productService.getProductsByCategoryId(this.selectedType).subscribe(
            (data) => {
              console.log('Response:', data);

              // Filter out the product that matches selectedProductName
              this.similarProductList = data.filter(
                (product: Product) => product.productId !== this.selectedProductName
              );

              console.log('Filtered Products Data:', this.similarProductList);
            },
            (error) => {
              console.error('Error fetching categories', error);
            }
          );
        }
      }

}

