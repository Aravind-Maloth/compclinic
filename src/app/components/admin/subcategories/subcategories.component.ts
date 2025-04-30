import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Subcategory, SubcategoryService } from '../../../services/subcategory.service';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatDialog } from '@angular/material/dialog';
import { SubCategoryFormComponent } from '../subcategory-form/subcategory-form.component';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';


@Component({
  selector: 'app-subcategories',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatListModule,
    MatIconModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSlideToggleModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './subcategories.component.html',
  styleUrl: './subcategories.component.css'
})
export class SubcategoriesComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['categoryName', 'name','actions']; // ✅ Fixed missing column
  dataSource = new MatTableDataSource<Subcategory>();
  originalSubcategoryName: string = '';
  filterSubcat : Subcategory[] =[];
  subCategory: Subcategory[]=[];
  searchQuery: string = '';
  loading: Boolean = false;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(private subcategoryService: SubcategoryService, private dialog: MatDialog, private snackBar: MatSnackBar,) {}

  ngOnInit(): void {
    this.loadSubcategories();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.dataSource.paginator = this.paginator; //  Ensure paginator is assigned after view loads
    });
  }

  loadSubcategories() {
    this.loading = true;
    this.subcategoryService.getSubcategories().subscribe(
      (data) => {
        this.loading = false;
        this.subCategory = data;
        this.filterSubcat =[...this.subCategory];
        this.dataSource.data = data;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        console.log("data:",data)
        },
      (error) => {
        this.loading = false;
        console.error('Error fetching subcategories', error);
      }
    );
  }


  applyFilter(event: Event) {
    this.searchQuery = (event.target as HTMLInputElement).value.trim().toLowerCase();

    // Ensure subCategory exists before filtering
    if (this.subCategory.length > 0) {
      this.filterSubcat = this.subCategory.filter(subcCats =>
        subcCats.subcategoryName && subcCats.subcategoryName.toLowerCase().includes(this.searchQuery)
      );

      this.dataSource.data = [...this.filterSubcat]; // Ensure change detection
    }

    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

  clearSearch() {
    this.searchQuery = ''; // Reset input field
    this.filterSubcat = [...this.subCategory]; // Reset to original data
    this.dataSource.data = [...this.subCategory]; // Update table data

    if (this.paginator) {
      this.paginator.firstPage();
    }
  }



  openAddSubCategoryDialog() {
    const dialogRef = this.dialog.open(SubCategoryFormComponent, { width: '500px', height: 'auto', disableClose: true ,  panelClass: 'custom-dialog-container'});

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadSubcategories();
      }
    });
  }

  openEditCategoryForm(subcategory: Subcategory) {
    const dialogRef = this.dialog.open(SubCategoryFormComponent, { width: '500px', height: 'auto', disableClose: true, data: subcategory,  panelClass: 'custom-dialog-container' });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadSubcategories();
      }
    });
  }

  onToggleStatus(subcategory: Subcategory) {
    this.loading = true;
    subcategory.updateSubProductStatus = subcategory.updateSubProductStatus === 1 ? 0 : 1;
    //window.location.reload();
    // Send the entire subcategory object to the backend
    this.subcategoryService.updatecategoryStatus(subcategory)
      .subscribe(
        (response) => {
          console.log('Status updated successfully:', response);
          this.loading = false;
          //  Re-sort the table after toggling
          //this.dataSource.data = [...this.dataSource.data].sort((a, b) => b.updateSubProductStatus - a.updateSubProductStatus);
        },
        (error) => {
          this.loading = false;
          console.error('Error updating subcategory status:', error);

          this.snackBar.open('Failed to update status. Please try again.', 'Close', {
            // Auto close after 3 sec
            horizontalPosition: 'center', // Center horizontally
            verticalPosition: 'top', // Center vertically
            panelClass: ['snackbar-success'] // Custom styling (Optional)
          });
        }
      );
  }


}
