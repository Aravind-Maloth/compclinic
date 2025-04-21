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
import { EditorModule , TINYMCE_SCRIPT_SRC} from '@tinymce/tinymce-angular';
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
  providers:[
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
  selectedFiles: File[] = []; // Store multiple selected files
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
      console.log('has Data');

      this.selectedFileName = data?.imageName;
      this.isAddMode = false;
      this.productId = data?.productId;
      this.imageUrls = data.imageUrls;
      console.log('imageUrls:' + this.imageUrls);
      console.log('subcategoryId value:' + data?.subcategoryId);
      this.getCategoryId(data?.subcategoryId);
    }
    console.log('No Data' + this.isAddMode);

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
          Validators.pattern(/^\d+(\.\d{1,2})?$/), // Only numbers with up to 2 decimal places
          Validators.min(0.01), // Prevents zero & negative values
        ],
      ],
      stock: [
        data?.stock ||'',
        [
          Validators.required,
          Validators.pattern(/^\d+$/), // Only whole numbers allowed
          Validators.min(1), // Prevents zero & negatives
        ],
      ],
            // stock: [data?.stock || '', [Validators.required, Validators.min(0)]],
      subcategoryId: [data?.subcategoryId, Validators.required],
      categoryId: [[0], Validators.required],
      createdBy: [data?.createdBy || ''],
      updatedBy: [data?.updatedBy || ''],
      imageFile: [''],
      imageUrl: [data?.imageUrl || ''],
    });
console.log("categoryId Value:"+this.categoryId);
    this.loadSubcategories(this.categoryId);
  }

  ngOnInit(): void {
    this.loadCategories();
    if (this.data?.categoryId) {
      this.productForm.patchValue({
        categoryId: this.data.categoryId,
      });
      this.onCategoryChange(this.data.categoryId);
    }

    if (this.data?.subcategoryId) {
      this.productForm.patchValue({
        subcategoryId: this.data.subcategoryId,
      });
    }
    // this.productForm.get('subcategoryId')?.disable();
  }

  onRemoveImage(index: number) {
    const removedImage = this.imageUrls[index];
    this.removedImages.push(removedImage);
    this.imageUrls.splice(index, 1);
    console.log("RI"+this.removedImages);

    console.log("IU:"+this.imageUrls);
  }
  // onEditorContentChange(content: Event): void {
  //   const maxLength = 400;
  //   console.log(content);

  //   const plainText = this.stripHtml('');

  //   if (plainText.length > maxLength) {
  //     const trimmedText = plainText.substring(0, maxLength);
  //     const editorInstance = tinymce.activeEditor;
  //     if (editorInstance) {
  //       editorInstance.setContent(trimmedText); // Set trimmed content
  //     }
  //   }
  // }

  // stripHtml(html: string): string {
  //   const div = document.createElement('div');
  //   div.innerHTML = html;
  //   return div.textContent || div.innerText || '';
  // }
  onCategoryChange(categoryId: any) {
    if (!categoryId || categoryId === '0') {
      this.subcategories = []; // Clear subcategories if invalid category
      this.productForm.get('subcategoryId')?.disable();
      return;
    }

    this.categoryId = categoryId;
    this.loadSubcategories(categoryId);
    this.productForm.get('subcategoryId')?.enable();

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

    this.productForm.controls[field].setValue(value, { emitEvent: false });
  }

  loadCategories() {
    console.log('Entered into load categories');
    // Load Active Categories for add product 
    if(this.isAddMode)
    {
          this.categoryService.getActiveCategories().subscribe(
      (data) => {
        console.log('Response:' + data);
        this.categories = data;
        console.log('Active Categories Data:' + this.categories);
      },
      (error) => {
        console.error('Error fetching active categories', error);
      }
    );
  } else{
    //load all categories for edit product
    this.categoryService.getCategories().subscribe(
      (data) => {
        this.categories = data;
        console.log('All categories:', this.categories);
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
        console.log(data);
        console.log('categoryId value:', data.categoryId);
        this.categoryId = data.categoryId ?? 0;
        this.categoryName = data.categoryName;
        console.log(this.categoryName);
        console.log(this.categoryId);
        this.subcategoryid = data.subcategoryId;
        this.subcategoryName = data.subcategoryName;

        console.log('subcategoryid value: ' + this.subcategoryid);
        console.log('subcategoryName value: ' + this.subcategoryName);

        this.productForm.patchValue({ categoryId: this.categoryId });
        this.productForm.patchValue({ subcategoryId: this.subcategoryid });

        const selectedCategory = this.categories.find(
          (category) => category.categoryId === this.categoryId
        );
        console.log('Category Name:', selectedCategory?.categoryId);
        console.log('Category Name:', selectedCategory?.categoryName);
        console.log("selected categoryid:"+selectedCategory)
        this.loadSubcategories(selectedCategory?.categoryId);
      },
      (error) => {
        console.error('Error fetching categoryId:', error);
      }
    );
  }

  // loadSubcategories(categoryId: any) {
  //   console.log(categoryId);

  //   this.subcategoryService
  //     .getActiveSubCategories(categoryId)
  //     .subscribe((data) => {
  //       this.subcategories = data;
  //     });
  // } 

  loadSubcategories(categoryId?: number) {
    console.log('Entered into loadSubcategories');
  
    if (this.isAddMode) {
      // Load only active subcategories for the selected category in Add mode
      if(categoryId != undefined)
      this.subcategoryService.getActiveSubCategories(categoryId).subscribe(
        (data) => {
          this.subcategories = data;
          console.log('Active Subcategories:', this.subcategories);
        },
        (error) => {
          console.error('Error fetching active subcategories', error);
        }
      );
    } else {
      // Load all subcategories for Edit mode
      this.subcategoryService.getSubcategories().subscribe(
        (data) => {
          this.subcategories = data;
          console.log('All Subcategories:', this.subcategories);
        },
        (error) => {
          console.error('Error fetching all subcategories', error);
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

    if(this.data){
      console.log("ImageUrls:"+this.imageUrls.length);
      console.log("new files:"+newFiles.length);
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
    console.log('entered into saveProduct() method...'+this.productForm.value.subcategoryId);

    const productName = this.productForm.value.productName.trim();
    const description = this.productForm.value.description.trim();

    const shortDescription = this.productForm.value.shortDescription.trim();

    if (this.productForm.value.subcategoryId === null) {
      console.log('entered');
      this.errorMessage = 'Select Product Brand';
      return;
    }

    if (!productName) {
      this.errorMessage = 'Product Name should not be empty';
      return;
    }

    if (/^[^a-zA-Z0-9]/.test(productName)) {
      this.errorMessage =
        'Product Name should not start with a special character';
      return;
    }

    if (/^\d/.test(productName)) {
      this.errorMessage = 'Product Name should not start with a number';
      return;
    }

    if (/^\d+$/.test(productName)) {
      this.errorMessage = 'Product Name should not contain only numbers';
      return;
    }

    if (!/^[a-zA-Z0-9 ]+$/.test(productName)) {
      this.errorMessage = 'Product Name should not contain special characters';
      return;
    }

    if(shortDescription === ''){
      this.errorMessage = 'Short Description should not be empty.';
      return;
    }

    if(shortDescription.length > 500){
      this.errorMessage = 'allowed only 500 characters';
      return;
    }

    if (
      description === '' ||
      description == null
    ) {
      this.errorMessage = 'Specifications should not be empty';
      return;
    }

    if(description.length > 401){
      this.errorMessage = 'Specifications allows only 400 characters..';
    }


   if (
      this.productForm.value.price === '' ||
      this.productForm.value.price == null
    ) {
      this.errorMessage = 'Price should not be empty';
      return;
    }

    if (
      !/^\d+(\.\d+)?$/.test(this.productForm.value.price) ||
      this.productForm.value.price <= 0
    ) {
      this.errorMessage = 'Price should be a positive number';
      return;
    }

    if (this.productForm.value.price < 0) {
      this.errorMessage = 'Price should not be less than 0';
      return;
    }

    if(this.priceValidation){
      return;
    }

    if (
      this.productForm.value.stock === '' ||
      this.productForm.value.stock == null
    ) {
      this.errorMessage = 'Stock should not be empty';
      return;
    }

    if (this.productForm.value.stock < 0) {
      this.errorMessage = 'stock should not be less than 0';
      return;
    }

    const stockValue = parseInt(this.productForm.value.stock, 10);

    if (!/^\d+$/.test(this.productForm.value.stock) || stockValue < 0) {
      this.errorMessage = 'Stock should be zero or a positive integer';
      return;
    }


    if(this.isAddMode) {
      console.log("isAddMode Value:"+this.isAddMode)
      if (this.selectedFiles.length === 0) {
        this.imageErrorMessage = "You must upload at least one file to proceed."
        return;
      }
    } else {
      if (this.imageUrls.length ===0 && this.selectedFiles.length === 0) {
        this.imageErrorMessage = "You must upload at least one file to proceed."
        return;
      }
    }


    this.loading = true;
    this.errorMessage = '';
    const product: Product = {
      productId: 0,
      productName: this.productForm.value.productName,
      shortDescription: this.productForm.value.shortDescription,
      description: this.productForm.value.description,
      price: this.productForm.value.price,
      stock: this.productForm.value.stock,
      subcategoryId: this.productForm.value.subcategoryId,
      categoryId: this.productForm.value.categoryId,
      adminId: 1,
      updateProductStatus: 0,
      productImage: this.selectedFile?.name ? this.selectedFile.name : '',
      imageName: this.selectedFile?.name ? this.selectedFile.name : '',
    };
    console.log('subcategory Value:' + this.productForm.value.subcategoryId);

    const formData = new FormData();
    formData.append(
      'productDTO',
      new Blob([JSON.stringify(product)], { type: 'application/json' })
    );

    this.selectedFiles.forEach((file, index) => {
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      if (fileExtension !== 'jpeg' && fileExtension !== 'jpg'  && fileExtension !== 'png') {
        this.errorMessage = 'Please upload only JPEG, JPG, or PNG files.';
        return;
      }
      formData.append('imageFile', file);

    });
    if (this.isAddMode) {

          this.productService.addProduct(formData).subscribe(
            (data) => {
              this.loading = false;
              console.log(data);
              this.snackBar.open('Product  Added Successfully!', 'Close', {
                duration: 3000,
                horizontalPosition: 'center',
                verticalPosition: 'top',
                panelClass: ['snackbar-success']
              });
              this.dialogRef.close(true);

            },
            (error) => {
              this.loading = false;
              console.log("error");
              const errorMessage = error?.error?.text;
              console.log(errorMessage);
              if(errorMessage === 'Product already exists'){
                console.log("if");
                this.snackBar.open('Product already exists!', 'Close', {

                  horizontalPosition: 'center',
                  verticalPosition: 'top',
                  panelClass: ['snackbar-success']
                });
              } else {
                console.log("else");
                 this.snackBar.open(errorMessage, 'Close', {

                  horizontalPosition: 'center',
                  verticalPosition: 'top',
                  panelClass: ['snackbar-success']
                });
                this.dialogRef.close(true);
            }
            }
          );

    } else {
      this.productService.updateProduct(this.productId, this.removedImages,formData).subscribe(

        () => {
          this.loading = false;

          this.dialogRef.close(true);
        },

        (error) => {
          this.loading = false;
          console.log("error");
          const errorMessage = error?.error?.text;
          console.log(errorMessage);

          if(errorMessage === 'Product already exists'){
            console.log("if");
            this.snackBar.open('Product  Already Exist !', 'Close', {

              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['snackbar-success']
              });
          } else {
            console.log("else");

            this.snackBar.open('Product  Updated Successfully!', 'Close', {
              duration: 3000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['snackbar-success']
            }).afterDismissed().subscribe(() => {
              window.location.reload();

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
      const allowedKeys = [
        'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
        'Tab', 'Control', 'Meta', 'Shift', 'Alt', 'Escape'
      ];

      editor.on('keydown', (e: KeyboardEvent) => {
        const content = editor.getContent({ format: 'text' });
        const length = content.length;

        if (length >= 400 && !allowedKeys.includes(e.key)) {
          e.preventDefault(); // Block extra typing
        }
      });

      editor.on('paste', (e: ClipboardEvent) => {

        e.preventDefault();

        const currentContent = editor.getContent({ format: 'text' });

        const currentLength = currentContent.length;

        const pasteText = e.clipboardData?.getData('text/plain') || ''; // use plain text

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




}
