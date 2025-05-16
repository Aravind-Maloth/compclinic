import { Component, Inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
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
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EditorModule, TINYMCE_SCRIPT_SRC } from '@tinymce/tinymce-angular';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ReactiveFormsModule } from '@angular/forms';
import tinymce from 'tinymce';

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
    MatProgressSpinnerModule,
    EditorModule,
  ],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.css',
  providers: [
    { provide: TINYMCE_SCRIPT_SRC, useValue: 'tinymce/tinymce.min.js' }
  ]
})
export class ProductFormComponent implements OnInit {
  productForm: FormGroup;
  categories: Category[] = [];
  subcategories: Subcategory[] = [];
  selectedFile: File | null = null;
  isAddMode: boolean = true;
  productId: number = 0;
  errorMessage: string = '';
  imageErrorMessage: string = '';
  selectedFileName: string = '';
  categoryId: number = 0;
  categoryName: string = '';
  productData: Product[] = [];
  filename: string = '';
  subcategoryid: number = 0;
  subcategoryName: string = '';
  selectedFiles: File[] = [];
  selectedFileNames: string[] = [];
  loading: boolean = false;
  priceValidation: boolean = false;
  imageUrls: string[] = [];
  imageUrlNames: string[] = [];
  removedImages: string[] = [];
  previewUrls: string[] = [];
  maxChars = 400;
  editorContent: string = '';
  cleanEditorContentLength: number = 0;
  charExceeded: boolean = false;
  charLimitError: string = '';
  showAddStock = false;
  showRemoveStock = false;
  adjustQuantity: number = 0;
  decimalError: boolean = false;


  private charLimitErrorTimer: any = null;
  parsedKeyValuePairs: { key: string, value: string }[] = [];

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private snackBar: MatSnackBar,
    private categoryService: CategoryService,
    private subcategoryService: SubcategoryService,
    public dialogRef: MatDialogRef<ProductFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    if (this.data) {
      this.selectedFileName = data?.imageName;
      this.isAddMode = false;
      this.productId = data?.productId;
      this.imageUrls = data.imageUrls;
      this.getCategoryId(data?.subcategoryId);
    }

    this.productForm = this.fb.group({
      productName: [data?.productName || '', Validators.required],
      shortDescription: [
        data?.shortDescription || '',
        [Validators.required, Validators.maxLength(500)]
      ],
      description: [data?.description || '', Validators.required],
      price: [
        data?.price || '',
        [
          Validators.required,
          Validators.pattern(/^\d+(\.\d{1,2})?$/),
          Validators.min(0.01),
        ],
      ],
      stock: [
        { value: data?.stock || '', disabled: !!data },
        [
          Validators.required,
          Validators.pattern(/^\d+$/),
          Validators.min(1),
        ],
      ],
      reorderLevel: [
       this.data?.reorderLevel || '' ,
        [
          Validators.required,
          Validators.pattern(/^\d+$/),
          Validators.min(1),
        ],
      ],
      subcategoryId: [data?.subcategoryId, Validators.required],
      categoryId: [[0], Validators.required],
      createdBy: [data?.createdBy || ''],
      updatedBy: [data?.updatedBy || ''],
      imageFile: [''],
      imageUrl: [data?.imageUrl || ''],
    });
  }

  ngOnInit(): void {
    this.loadCategories();
    if (this.data?.categoryId) {
      this.productForm.patchValue({ categoryId: this.data.categoryId });
      this.subcategoryService.getActiveSubCategories(this.data.categoryId).subscribe((subs) => {
        this.subcategories = subs;
        const isSubValid = subs.some(sub => sub.subcategoryId === this.data.subcategoryId);
  
        if (!isSubValid && this.data?.subcategoryId) {
          this.subcategoryService.getSubcategory(this.data.subcategoryId).subscribe(sub => {
            if (sub) {
              this.subcategories.push(sub);
            }
            this.productForm.patchValue({ subcategoryId: this.data.subcategoryId });
          });
        } else {
          this.productForm.patchValue({ subcategoryId: this.data.subcategoryId });
        }
      });
    }
  }
  
  onRemoveImage(index: number) {
    const removedImage = this.imageUrls[index];
    this.removedImages.push(removedImage);
    this.imageUrls.splice(index, 1);
  }

  onCategoryChange(categoryId: any) {
    if (!categoryId || categoryId === '0') {
      this.subcategories = [];
      this.productForm.get('subcategoryId')?.disable();
      return;
    }

    this.categoryId = categoryId;
    this.loadSubcategories(categoryId);
    this.productForm.get('subcategoryId')?.enable();

    // In edit mode, reset subcategory if it doesn't belong to new category
    if (!this.isAddMode && this.productForm.value.subcategoryId) {
      const currentSubInNewCategory = this.subcategories.some(
        sub => sub.subcategoryId === this.productForm.value.subcategoryId
      );
      
      if (!currentSubInNewCategory) {
        this.productForm.patchValue({ subcategoryId: null });
      }
    }
  }

  restrictPriceInput(event: KeyboardEvent) {
    const char = event.key;
    if (!char.match(/[\d.]/) || (char === '.' && (event.target as HTMLInputElement).value.includes('.'))) {
      event.preventDefault();
    }
  }

  restrictStockInput(event: KeyboardEvent) {
    const char = event.key;
    if (!char.match(/\d/)) {
      event.preventDefault();
    }
  }

  sanitizeInput(field: string) {
    let value = this.productForm.controls[field].value;

    if (field === 'price') {
      value = value.replace(/[^0-9.]/g, '');
      const parts = value.split('.');
      if (parts.length > 2 || (parts[1] && parts[1].length > 2)) {
        this.priceValidation = true;
      } else {
        this.priceValidation = false;
      }
    } else if (field === 'stock') {
      value = value.replace(/\D/g, '');
    }
    else if (field === 'reorderLevel') {
      value = value.replace(/\D/g, '');
    }

    this.productForm.controls[field].setValue(value, { emitEvent: false });
  }

  loadCategories() {
    if (this.isAddMode) {
      this.categoryService.getActiveCategories().subscribe(
        (data) => {
          this.categories = data;
        },
        (error) => {
          console.error('Error fetching active categories', error);
        }
      );
    } else {
      this.categoryService.getCategories().subscribe(
        (data) => {
          this.categories = data;
        },
        (error) => {
          console.error('Error fetching all categories', error);
        }
      );
    }
  }

  getCategoryId(subcategoryId: number) {
    this.subcategoryService.getSubcategory(subcategoryId).subscribe(
      (data) => {
        this.categoryId = data.categoryId ?? 0;
        this.categoryName = data.categoryName;
        this.subcategoryid = data.subcategoryId;
        this.subcategoryName = data.subcategoryName;

        this.productForm.patchValue({ categoryId: this.categoryId });
        this.productForm.patchValue({ subcategoryId: this.subcategoryid });

        this.loadSubcategories(this.categoryId);
      },
      (error) => {
        console.error('Error fetching categoryId:', error);
      }
    );
  }

  // loadSubcategories(categoryId?: number) {
  //   if (categoryId) {
  //     this.subcategoryService.getActiveSubCategories(categoryId).subscribe(
  //       (data) => {
  //         this.subcategories = data;
          
  //         // In edit mode, ensure current subcategory is included even if inactive
  //         if (!this.isAddMode && this.data?.subcategoryId) {
  //           const currentSubcategory = this.subcategories.find(
  //             sub => sub.subcategoryId === this.data.subcategoryId
  //           );
            
  //           if (!currentSubcategory) {
  //             this.subcategoryService.getSubcategory(this.data.subcategoryId).subscribe(
  //               sub => {
  //                 if (sub) {
  //                   this.subcategories.push(sub);
  //                 }
  //               }
  //             );
  //           }
  //         }
  //       },
  //       (error) => {
  //         console.error('Error fetching subcategories', error);
  //       }
  //     );
  //   }
  // }

  loadSubcategories(categoryId?: number) {
    if (categoryId) {
      this.subcategoryService.getActiveSubCategories(categoryId).subscribe(
        (data) => {
          this.subcategories = data;
  
          // If category is changed (not initialization), ensure subcategory is valid
          const selectedSubId = this.productForm.get('subcategoryId')?.value;
          const isValid = this.subcategories.some(sub => sub.subcategoryId === selectedSubId);
          if (!isValid) {
            this.productForm.patchValue({ subcategoryId: null });
          }
        },
        (error) => {
          console.error('Error fetching subcategories', error);
        }
      );
    }
  }
  

  onFilesSelected(event: any) {
    this.imageErrorMessage = "";
    const files: FileList = event.target.files;

    if (!files.length) return;

    const newFiles = Array.from(files).filter((file) => {
      const fileSizeMB = file.size / (1024 * 1024);
      const fileExtension = file.name.split('.').pop()?.toLowerCase();

      if (fileExtension !== 'jpeg' && fileExtension !== 'jpg' && fileExtension !== 'png') {
        this.imageErrorMessage = `Invalid file type: ${file.name}. Please upload JPEG or PNG files only.`;
        return false;
      }

      if (fileSizeMB > 2) {
        this.imageErrorMessage = `File ${file.name} exceeds the 2MB limit.`;
        return false;
      }

      return true;
    });

    if (this.data) {
      if (this.imageUrls.length + this.selectedFiles.length + newFiles.length > 4) {
        this.imageErrorMessage = `You can upload a maximum of 4 images.`;
        return;
      }
    } else {
      if (this.selectedFiles.length + newFiles.length > 4) {
        this.imageErrorMessage = `You can upload a maximum of 4 images.`;
        return;
      }
    }

    for (let file of newFiles) {
      this.selectedFiles.push(file);
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewUrls.push(e.target.result);
      };
      reader.readAsDataURL(file);
    }
    this.errorMessage = '';
  }

  removeFile(index: number) {
    this.selectedFiles.splice(index, 1);
    this.previewUrls.splice(index, 1);
  }

  saveProduct() {
    this.imageErrorMessage = "";
    this.errorMessage = "";
    const rawValues = this.productForm.getRawValue();
    this.productForm.value.stock = rawValues.stock;
    const productName = this.productForm.value.productName.trim();
    const description = this.productForm.value.description.trim();
    const shortDescription = this.productForm.value.shortDescription.trim();
    const stock = this.productForm.value.stock;
    const reorderLevel = this.productForm.value.reorderLevel;

    if (this.productForm.value.subcategoryId === null) {
      this.loading = false;
      this.errorMessage = 'Select Product Brand';
      return;
    }

    if (!productName) {
      this.loading = false;
      this.errorMessage = 'Product Name should not be empty';
      return;
    }

    if (/^[^a-zA-Z0-9]/.test(productName)) {
      this.loading = false;
      this.errorMessage = 'Product Name should not start with a special character';
      return;
    }

    if (/^\d/.test(productName)) {
      this.loading = false;
      this.errorMessage = 'Product Name should not start with a number';
      return;
    }

    if (/^\d+$/.test(productName)) {
      this.loading = false;
      this.errorMessage = 'Product Name should not contain only numbers';
      return;
    }

    if (!/^[a-zA-Z0-9 ]+$/.test(productName)) {
      this.loading = false;
      this.errorMessage = 'Product Name should not contain special characters';
      return;
    }

    if (shortDescription === '') {
      this.loading = false;
      this.errorMessage = 'Short Description should not be empty.';
      return;
    }

    if (shortDescription.length > 500) {
      this.loading = false;
      this.errorMessage = 'allowed only 500 characters';
      return;
    }

    if (description === '' || description == null) {
      this.loading = false;
      this.errorMessage = 'Specifications should not be empty';
      return;
    }

    if (description.length > 401) {
      this.loading = false;
      this.errorMessage = 'Specifications allows only 400 characters..';
    }

    if (this.productForm.value.price === '' || this.productForm.value.price == null) {
      this.loading = false;
      this.errorMessage = 'Price should not be empty';
      return;
    }

    if (!/^\d+(\.\d+)?$/.test(this.productForm.value.price) || this.productForm.value.price <= 0) {
      this.loading = false;
      this.errorMessage = 'Price should be a positive number';
      return;
    }

    if (this.productForm.value.price < 0) {
      this.loading = false;
      this.errorMessage = 'Price should not be less than 0';
      return;
    }

    if (this.priceValidation) {
      this.loading = false;
      return;
    }

    if (this.productForm.value.stock === '' || this.productForm.value.stock == null) {
      this.loading = false;
      this.errorMessage = 'Stock should not be empty';
      return;
    }

    if (this.productForm.value.stock < 0) {
      this.loading = false;
      this.errorMessage = 'stock should not be less than 0';
      return;
    }

    const stockValue = parseInt(this.productForm.value.stock, 10);

    if (!/^\d+$/.test(this.productForm.value.stock) || stockValue < 0) {
      this.loading = false;
      this.errorMessage = 'Stock should be zero or a positive integer';
      return;
    }

    const reorderLevelValue = parseInt(this.productForm.value.reorderLevel, 10);
    if (!reorderLevelValue || isNaN(reorderLevelValue)) {
      this.loading = false;
      this.errorMessage = 'ReOrder Level should not be empty, zero, or invalid.';
      return;
    }
    if (!/^\d+$/.test(this.productForm.value.reorderLevel) || reorderLevel < 0) {
      this.loading = false;
      this.errorMessage = 'ReOrder Level should be zero or a positive integer';
      return;
    }

   
    if (this.isAddMode) {
      if (this.selectedFiles.length === 0) {
        this.loading = false;
        this.imageErrorMessage = "You must upload at least one file to proceed."
        return;
      }
    } else {
      if (this.imageUrls.length === 0 && this.selectedFiles.length === 0) {
        this.loading = false;
        this.imageErrorMessage = "You must upload at least one file to proceed."
        return;
      }
    }

    this.loading = true;
    this.errorMessage = '';
    const adminId = parseInt(localStorage.getItem('adminId') ?? '0');
    const product: Product = {
      productId: 0,
      productName: this.productForm.value.productName,
      shortDescription: this.productForm.value.shortDescription,
      description: this.productForm.value.description,
      price: this.productForm.value.price,
      stock: this.productForm.value.stock,
      subcategoryId: this.productForm.value.subcategoryId,
      categoryId: this.productForm.value.categoryId,
      adminId: adminId,
      updateProductStatus: 0,
      productImage: this.selectedFile?.name ?? '',
      imageName: this.selectedFile?.name ?? '',
      reorderLevel: this.productForm.value.reorderLevel
    };

    const formData = new FormData();
    formData.append(
      'productDTO',
      new Blob([JSON.stringify(product)], { type: 'application/json' })
    );

    this.selectedFiles.forEach((file, index) => {
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      if (fileExtension !== 'jpeg' && fileExtension !== 'jpg' && fileExtension !== 'png') {
        this.errorMessage = 'Please upload only JPEG, JPG, or PNG files.';
        return;
      }
      formData.append('imageFile', file);
    });
  
    if (this.isAddMode) {
      this.productService.addProduct(formData).subscribe(
        (data) => {
          this.loading = false;
          this.snackBar.open('Product Added Successfully!', 'Close', {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['snackbar-success']
          });
          this.dialogRef.close(true);
        },
        (error) => {
          this.loading = false;
          const errorMessage = error?.error?.text;
          if (errorMessage === 'Product already exists') {
            this.snackBar.open('Product already exists!', 'Close', {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['snackbar-success']
            });
          } else {
            this.snackBar.open(errorMessage, 'Close', {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['snackbar-success']
            });
            this.dialogRef.close(true);
          }
        }
      );
    }
    else {
      this.productService.updateProduct(this.productId, this.removedImages, formData).subscribe(
        () => {
          this.loading = false;
          this.snackBar.open('Product Updated Successfully!', 'Close', {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['snackbar-success']
          });
          this.dialogRef.close(true);
        },
        (error) => {
          this.loading = false;
          const errorMessage = error?.error?.text;
          if (errorMessage === 'Product already exists') {
            this.snackBar.open('Product Already Exist!', 'Close', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['snackbar-success']
            });
          } else {
            this.snackBar.open('Product Updated Successfully!', 'Close', {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['snackbar-success']
            });
            this.dialogRef.close(true);
          }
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

  get descriptionControl() {
    return this.productForm.get('description');
  }

  onEditorInput(content: string): void {
    this.editorContent = content;
    const plainText = content.replace(/<[^>]+>/g, '');
    this.cleanEditorContentLength = plainText.length;
    this.charExceeded = this.cleanEditorContentLength > 400;

    if (!this.charExceeded) {
      this.charLimitError = '';
    }

    this.parseKeyValuePairs(plainText);
  }

  parseKeyValuePairs(text: string) {
    const regex = /([^:]+):([^:]+)(?=\s|$)/g;
    const result: { key: string, value: string }[] = [];

    let match;
    while ((match = regex.exec(text)) !== null) {
      result.push({
        key: match[1].trim(),
        value: match[2].trim()
      });
    }

    this.parsedKeyValuePairs = result;
  }

  tinymceConfig: any = {
    height: 300,
    menubar: false,
    branding: false,
    plugins: 'list link image table code',
    toolbar: 'undo redo | formatselect | bold italic | alignleft aligncenter alignright | bullist numlist outdent indent',
    statusbar: false,
    setup: (editor: any) => {
      editor.on('init', () => {
        const container = editor.getContainer();  // gayathri
        container.classList.add('custom-editor-border'); //gayathri
      });
      const allowedKeys = [
        'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
        'Tab', 'Control', 'Meta', 'Shift', 'Alt', 'Escape'
      ];

      editor.on('keydown', (e: KeyboardEvent) => {
        const content = editor.getContent({ format: 'text' });
        const length = content.length;

        if (length >= 400 && !allowedKeys.includes(e.key)) {
          e.preventDefault();
        }
      });

      editor.on('paste', (e: ClipboardEvent) => {
        e.preventDefault();
        const currentContent = editor.getContent({ format: 'text' });
        const currentLength = currentContent.length;
        const pasteText = e.clipboardData?.getData('text/plain') || '';
        const remainingLength = 399 - currentLength;
        const allowedText = pasteText.substring(0, Math.max(0, remainingLength));
        const safeHtml = allowedText
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/\r?\n/g, '<br>');

        if (safeHtml.length > 0) {
          editor.insertContent(safeHtml);
        }

        if (pasteText.length > allowedText.length || remainingLength <= 0) {
          this.charLimitError = 'Only first 400 characters were added.';
          if (this.charLimitErrorTimer) clearTimeout(this.charLimitErrorTimer);
          this.charLimitErrorTimer = setTimeout(() => {
            this.charLimitError = '';
          }, 3000);
        }

        setTimeout(() => {
          const updatedContent = editor.getContent({ format: 'text' });
          const plainText = updatedContent.replace(/<[^>]+>/g, '');
          const trimmed = plainText.substring(0, 400);
          this.cleanEditorContentLength = trimmed.length;
          this.charExceeded = this.cleanEditorContentLength >= 400;
          this.parseKeyValuePairs(trimmed);
        });
      });

      editor.on('input', () => {
        const content = editor.getContent({ format: 'text' });
        const length = content.length;
        this.cleanEditorContentLength = length;
        this.charExceeded = length >= 400;
        if (!this.charExceeded) {
          this.charLimitError = '';
        }
        this.parseKeyValuePairs(content);
      });
    }
  };

  toggleAddStock() {
    this.showAddStock = !this.showAddStock;
    this.showRemoveStock = false;
    this.adjustQuantity = 0;
  }
  
  toggleRemoveStock() {
    this.showRemoveStock = !this.showRemoveStock;
    this.showAddStock = false;
    this.adjustQuantity = 0;
  }
  
  adjustStock(action: 'add' | 'remove') {
    this.decimalError = false; // reset error
  
    const qty = this.adjustQuantity;
    let currentStock = parseInt(this.productForm.get('stock')?.value || '0', 10);
  
    if (isNaN(qty) || qty <= 0) return;
  
    // Check for decimal
    if (!Number.isInteger(qty)) {
      this.decimalError = true;
      return;
    }
  
    if (action === 'add') {
      currentStock += qty;
    } else {
      currentStock = Math.max(currentStock - qty, 0);
    }
  
    this.productForm.patchValue({ stock: currentStock });
  
    this.adjustQuantity = 0;
    this.showAddStock = false;
    this.showRemoveStock = false;
  }
}  
