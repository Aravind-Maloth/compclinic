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
    MatSlideToggleModule
  ],
  templateUrl: './subcategories.component.html',
  styleUrl: './subcategories.component.css'
})
export class SubcategoriesComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['categoryName', 'name','actions']; // ✅ Fixed missing column
  dataSource = new MatTableDataSource<Subcategory>();
  originalSubcategoryName: string = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(private subcategoryService: SubcategoryService, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.loadSubcategories();
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.dataSource.paginator = this.paginator; // ✅ Ensure paginator is assigned after view loads
    });
  }

  loadSubcategories() {
    this.subcategoryService.getSubcategories().subscribe(
      (data) => {
        console.log('Subcategory data received:', data);

        if (data && data.length > 0) {
          // ✅ Sorting: Enabled items (1) come first, Disabled items (0) come later
          this.dataSource.data = data.sort((a, b) => b.updateSubProductStatus - a.updateSubProductStatus);

          setTimeout(() => {
            if (this.paginator) {
              this.dataSource.paginator = this.paginator;
              this.paginator.length = data.length;
            }
          });
        } else {
          console.warn('No subcategories received');
        }
      },
      (error) => {
        console.error('Error fetching subcategories', error);
      }
    );
  }


  openAddSubCategoryDialog() {
    const dialogRef = this.dialog.open(SubCategoryFormComponent, { width: '500px', height: 'auto', disableClose: true });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadSubcategories();
      }
    });
  }

  openEditCategoryForm(subcategory: Subcategory) {
    const dialogRef = this.dialog.open(SubCategoryFormComponent, { width: '500px', height: 'auto', disableClose: true, data: subcategory });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadSubcategories();
      }
    });
  }

  onToggleStatus(subcategory: Subcategory) {
    // Toggle the status
    subcategory.updateSubProductStatus = subcategory.updateSubProductStatus === 1 ? 0 : 1;

    // Send the entire subcategory object to the backend
    this.subcategoryService.updatecategoryStatus(subcategory)
      .subscribe(
        (response) => {
          console.log('Status updated successfully:', response);

          // ✅ Re-sort the table after toggling
          this.dataSource.data = [...this.dataSource.data].sort((a, b) => b.updateSubProductStatus - a.updateSubProductStatus);
        },
        (error) => {
          console.error('Error updating subcategory status:', error);
          alert('Failed to update status. Please try again.');
        }
      );
  }


}
