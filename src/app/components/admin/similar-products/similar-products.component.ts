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
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-similar-products',
  imports: [FormsModule,
            CommonModule,
            MatFormFieldModule,
            MatSelectModule,
            MatInputModule,
            MatCheckboxModule,
            MatButtonModule,
            MatProgressSpinnerModule
  ],
  templateUrl: './similar-products.component.html',
  styleUrl: './similar-products.component.css'
})

export class SimilarProductsComponent implements OnInit{

  productTypes: Category[] = [];
  productBrands: Subcategory[] = [];
  productNames: Product[] = [];
  similarProductList: Product[] = [];

  response:any;
  selectedType : any;
  selectedBrand:any;
  selectedProductName: any | undefined = ''; 
  selectedCheckboxes: any[] = [];
  existingSimilarIds: number[] = []; 


  validationError = false;
  fieldErrors = {
    productType: false,
    productBrand: false,
    productName: false,
  };

  isExists: boolean= false;
  loading: Boolean = false;

  @ViewChild('productTypeField') productTypeField!: NgModel;
  @ViewChild('productBrandRef') productBrandField!: NgModel;
  @ViewChild('productNameRef') productNameField!: NgModel;
  
  constructor(private service: CategoryService,
              private  subcategoryService: SubcategoryService,
              private productService: ProductService,
              private similarProductsservice: SimilarproductsService,
              private snackBar: MatSnackBar
  ){}

  ngOnInit(){
    this.loadCategories();


  }

  onProductBrandChange() {
    this.selectedProductName = '';
    this.productNames = [];
  }

  onCheckboxChange(event: MatCheckboxChange) {
    console.log("value:"+event.source.value)
    const value = +event.source.value;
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
    this.loading = true;
    const controls: any = document.querySelectorAll('mat-select');
    controls.forEach((control: any) => control.focus());
  
    this.fieldErrors = {
      productType: false,
      productBrand: false,
      productName: false,
    };
    this.validationError = false;
  
    let isValid = true;
  
    if (!this.selectedType) { this.fieldErrors.productType = true; isValid = false; }
    if (!this.selectedBrand) { this.fieldErrors.productBrand = true; isValid = false; }
    if (!this.selectedProductName) { this.fieldErrors.productName = true; isValid = false; }
    if (this.selectedProductName !== undefined && this.selectedProductName !== '' && this.selectedCheckboxes.length === 0) { this.validationError = true; isValid = false; }
  
    if (!isValid) return;
  
    const adminId = parseInt(localStorage.getItem('adminId') ?? '0');
  console.log("existingSimilarIds:"+this.existingSimilarIds);
  console.log("selectedCheckboxes:"+this.selectedCheckboxes);

    const toAdd = this.selectedCheckboxes.filter(id => !this.existingSimilarIds.includes(id));
    const toDelete = this.existingSimilarIds.filter(id => !this.selectedCheckboxes.includes(id));
    console.log("toAdd:"+toAdd);
    console.log("toDelete:"+toDelete);
    const payload = {
      productId: this.selectedProductName,
      similarProductIds: toAdd,
      deletesimilarProductIds: toDelete,
      createdBy: adminId
    };
  
    this.similarProductsservice.addSimilarProducts(payload).subscribe(
      (data) => {
        this.loading = false;
        this.snackBar.open(data, 'Close', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['snackbar-success']
        });
        this.onCancel();
      },
      (error) => {
        this.loading = false;
        console.error('Error saving similar products', error);
      }
    );
  }
  

  onCancel() {
    this.selectedType = '';
    this.selectedBrand = '';
    this.selectedProductName = '';
    this.selectedCheckboxes = [];
    this.productBrands = [];
    this.productNames = [];
    this.similarProductList = [];
    this.validationError = false;
    this.isExists = false;
  
    this.fieldErrors = {
      productType: false,
      productBrand: false,
      productName: false,
    };
  
    this.productTypeField.control.markAsPristine();
    this.productTypeField.control.markAsUntouched();
    this.productTypeField.control.updateValueAndValidity();
  
    this.productBrandField.control.markAsPristine();
    this.productBrandField.control.markAsUntouched();
    this.productBrandField.control.updateValueAndValidity();
  
    this.productNameField.control.markAsPristine();
    this.productNameField.control.markAsUntouched();
    this.productNameField.control.updateValueAndValidity();
  }

  loadCategories() {
    this.loading = true;
    console.log('Entered into load categories');
    this.service.getActiveCategories().subscribe(
      (data) => {
        this.loading = false;
        console.log('Response:' + data);
        this.productTypes = data;
        console.log('Categories Data:' + this.productTypes);
      },
      (error) => {
        this.loading = false;
        console.error('Error fetching categories', error);
      }
    );

  }

  loadSubcategories() {
    this.loading = true;
    this.isExists= false;
    this.selectedCheckboxes=[];
    this.productNames = [];
    this.similarProductList = [];
    if(this.selectedType !=='' && this.selectedType !== 0){}
    this.subcategoryService
      .getActiveSubCategories(this.selectedType)
      .subscribe((data) => {
        this.loading = false;
        this.productBrands = data;
      });
    }

    loadProducts() {
      this.loading = true;
      this.isExists= false;
      this.productNames=[];
      this.selectedCheckboxes=[];
      this.similarProductList = [];
      if(this.selectedBrand !== '' && this.selectedBrand !== 0){}
      this.productService
        .getActiveProductBySubCategoryId(this.selectedBrand)
        .subscribe((data) => {
          this.loading = false;
          console.log("data:"+data)
          this.productNames = data;
        });


      }

      loadSimilarProducts() {
        this.loading = true;
        if (this.selectedProductName !== 0 && this.selectedProductName !== '') {
          this.selectedCheckboxes = [];
          this.existingSimilarIds = [];
      
          this.productService.getSimilarProducts(this.selectedProductName).subscribe(
            (data: Product[]) => {
              this.existingSimilarIds = data.map(p => p.productId);
              this.selectedCheckboxes = [...this.existingSimilarIds]; // default check
      
              this.productService.getProductsByCategoryId(this.selectedType).subscribe(
                (allProducts: Product[]) => {
                  this.similarProductList = allProducts.filter(
                    (product: Product) => product.productId !== this.selectedProductName
                  );
                  this.isExists = true;
                  this.loading = false;
                },
                (error) => {
                  this.loading = false;
                  console.error('Error fetching products', error)
                }
              );
            },
            (error) => {
              this.loading = false;
              console.error('Error fetching similar products', error)
            }
          );
        }
      }

}

