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
        console.log('Subcategory data:', data); // ✅ Debug API response

        if (data && data.length > 0) {
          this.dataSource.data = data;
          setTimeout(() => {
            if (this.paginator) {
              this.dataSource.paginator = this.paginator; // ✅ Assign paginator after data loads
              this.paginator.length=data.length;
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
    const newStatus = subcategory.updateSubProductStatus === 1 ? 0 : 1;
    subcategory.updateSubProductStatus = newStatus;

    this.subcategoryService.updatecategoryStatus(subcategory)
      .subscribe(
        (data) => {
          alert(data);
          this.loadSubcategories(); // ✅ Reload only the data after alert
        },
        (error) => console.error('Error updating subcategory status', error)
      );
  }
}
