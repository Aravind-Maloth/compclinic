import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog } from '@angular/material/dialog';
import { ProductOrderDetailsComponent } from '../product-order-details/product-order-details.component';
import { ActivatedRoute, NavigationStart, Route, Router } from '@angular/router';
import { ProductService } from '../../../services/product.service';
import { MatSnackBar } from '@angular/material/snack-bar';

import { filter } from 'rxjs/operators';
@Component({
  selector: 'app-reports',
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
    MatSortModule,
    MatSelectModule
  ],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['order', 'product', 'payment', 'quantity','paymentDate', 'status', 'actions'];
  dataSource = new MatTableDataSource<any>();
  editRow: any = null;
  statusOptions: string[] = ['NEW', 'PENDING', 'DELIVERED'];
  reportType: string = '';
  isDropdownOpen: boolean = false;
  editStatusValue: string = '';

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private dialog: MatDialog,
    private route: ActivatedRoute,
    private service: ProductService,
    private router: Router,
    private snackBar: MatSnackBar,

  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.reportType = params['type'];
      this.loadOrders();
    });

    this.router.events
    .pipe(filter(event => event instanceof NavigationStart))
    .subscribe(() => {
      if (this.editRow) {
        this.editRow = null;
      }
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadOrders() {
    this.service.getAllOrders(this.reportType).subscribe(
      (data) => {
        this.dataSource.data = data;
      },
      (error) => {
        console.error('Error fetching products', error);
      }
    );
  }

  enableEdit(element: any) {
    this.editRow = {
      orderId: element.orderId,
      paymentRecordId: element.paymentRecordId,
      orderStatus: element.orderStatus // store original status
    };
    this.editStatusValue = element.orderStatus; // bind this to dropdown
  }


  save(row: any) {
  const id = localStorage.getItem('adminId');
  const adminId = parseInt(id ?? '0');
   console.log("os:"+row.purchaseOrderId)
    this.service.updateOrderStatus(row.paymentRecordId, this.editStatusValue,adminId).subscribe({
      next: (res) => {
        console.log('Order status updated successfully');
        this.snackBar.open('Order status updated successfully', 'Dismiss', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['snackbar-warning']
        });

        // this.editRow = null;
        this.loadOrders();
        // this.loadOrders(); // Refresh table if needed
      },
      error: (err) => {
        console.error('Error updating status:', err);
      }
    });
  }


  cancel() {
    this.editRow = null;
  }

  openProductDetails(element: any): void {
    this.dialog.open(ProductOrderDetailsComponent, {
      width: '750px',
      height: '360px',
      data: element
    });
  }


}

