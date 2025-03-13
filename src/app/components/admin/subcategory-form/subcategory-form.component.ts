import { Component, Inject, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { Category, CategoryService } from '../../../services/category.service';
import { Subcategory, SubcategoryService } from '../../../services/subcategory.service';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';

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
    MatOptionModule ,
    MatIconModule,
    MatCardModule,
  ],
  templateUrl: './subcategory-form.component.html',
  styleUrls: ['./subcategory-form.component.css']
})
export class SubCategoryFormComponent implements OnInit{
  subcategoryName: string = '';
  categoryId: number = 0;
  categories: Category[] = [];
  isAddMode: boolean = true;
  status: number = 0;
  errorMessage :string= "";

  constructor(
    private subCategoryService: SubcategoryService,
    private categoryService: CategoryService,
    private dialogRef: MatDialogRef<SubCategoryFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Subcategory | null
  ) {
    console.log("Received category data:", data);

    if (data?.subcategoryName) {

      this.isAddMode = false;
      this.subcategoryName = data.subcategoryName;
      this.categoryId = data.categoryId??0;
      this.status = data.updateSubProductStatus;

    }
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  preventNumbers(event: KeyboardEvent) {
    const inputChar = String.fromCharCode(event.charCode);
    const currentValue = (event.target as HTMLInputElement).value + inputChar;

    // If the current value is only numbers, prevent the input
    if (/^\d+$/.test(currentValue)) {
      event.preventDefault();
    }

    let trimmedName = this.subcategoryName.trim();
    console.log(`'${trimmedName}'`);

    if (!/^[a-zA-Z][a-zA-Z0-9 ]*$/.test(trimmedName)) {
      this.errorMessage = "Sub-Category Name should only contain alphabets, numbers, and spaces, and cannot start with a space or number.";
      return;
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

  saveSubCategory() {

    console.log("subcategoryName..."+this.subcategoryName)
    console.log("categoryId..."+this.categoryId)

    if(this.categoryId==0){
      this.errorMessage = "Select Category";
      return;
    }
    if (!this.subcategoryName.trim()) {
      this.errorMessage ="Subcategory Name should not be empty"
      return;
    }

    if (this.isAddMode) {
      console.log("addmode...")
      const newCategory: Subcategory = { subcategoryName: this.subcategoryName, categoryId: this.categoryId,createdBy: 1,updateSubProductStatus: 0,subcategoryId:0,categoryName:""};
      console.log("subcategory Input Data:"+newCategory);
      let trimmedName = this.subcategoryName.trim();
      console.log(`'${trimmedName}'`);
      if (!/^[a-zA-Z][a-zA-Z0-9 ]*$/.test(trimmedName) || trimmedName.startsWith(' ') || /^[0-9]/.test(trimmedName)) {
        this.errorMessage = `Sub-Category Name should only contain alphabets, numbers, and spaces,
        and cannot start with a space or number.`;
        alert("Please enter a valid name");
      }else{
        this.subCategoryService.addSubcategory(newCategory).subscribe(
          (data) => {
            console.log("data:"+data);
            if(data && data !== "Subcategory Added Successfully") {
              console.log("exists");
            this.errorMessage = data;
            return;
            this.dialogRef.close(false);
          } else {
            console.log("success");
            alert(data);
            this.dialogRef.close(true);
          }
          },
          (error) => {
            console.log("Error....")
            console.error('Error fetching categories', error);
          }

      );
      }

    } else {
      console.log("not addmode...")
      const updatedCategory: Subcategory = {
        subcategoryId: this.data?.subcategoryId??0,
        categoryId:this.data?.categoryId,
        subcategoryName: this.subcategoryName,
        createdBy: 1,
        updateSubProductStatus: this.status,
        categoryName:""
      };
      let trimmedName = this.subcategoryName.trim();
      console.log(`'${trimmedName}'`);
      if (!/^[a-zA-Z][a-zA-Z0-9 ]*$/.test(trimmedName) || trimmedName.startsWith(' ') || /^[0-9]/.test(trimmedName)) {
        this.errorMessage = `Sub-Category Name should only contain alphabets, numbers, and spaces,
        and cannot start with a space or number.`;
        alert("Please enter a valid name");
      }
      else{
        this.subCategoryService.updateSubcategory(updatedCategory).subscribe(() => {
          alert('Sub-Category updated successfully!');
          this.dialogRef.close(true);
        });
      }
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
