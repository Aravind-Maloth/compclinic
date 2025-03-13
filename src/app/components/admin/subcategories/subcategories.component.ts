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
  displayedColumns: string[] = ['categoryName', 'name']; // ✅ Fixed missing column
  dataSource = new MatTableDataSource<Subcategory>();
  filterSubcat : Subcategory[] =[];
  subCategory: Subcategory[]=[];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;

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
        this.subCategory = data;
        this.filterSubcat =[...this.subCategory];
        this.dataSource.data = data;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
        },
      (error) => {
        console.error('Error fetching subcategories', error);
      }
    );
  }
  
  applyFilter(event:Event){
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.filterSubcat = this.subCategory.filter(subcCats=>
      subcCats.subcategoryName && subcCats.subcategoryName.toLowerCase().includes(filterValue)
    );

    this.dataSource.data = this.filterSubcat;
    if(this.paginator){
      this.paginator.firstPage();
    }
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
