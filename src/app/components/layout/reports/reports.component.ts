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
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../../services/auth.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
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
    MatSelectModule,
    MatProgressSpinnerModule,
    MatDatepickerModule,
    MatInputModule,
    MatNativeDateModule,
  ],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = ['order', 'product', 'payment', 'quantity','paymentDate', 'status', 'actions'];
  dataSource = new MatTableDataSource<any>();
  editRow: any = null;
  statusOptions: string[] = ['NEW', 'PENDING', 'DELIVERED','ALL'];
  reportType: string = '';
  isDropdownOpen: boolean = false;
  editStatusValue: string = '';
  loading: boolean = false;
  selectedStatus: string = '';
  searchQuery: string = '';
  originalOrders: any[] = [];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private dialog: MatDialog,
    private route: ActivatedRoute,
    private service: ProductService,
    private router: Router,
    private snackBar: MatSnackBar,
    private authService: AuthService

  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const typeFromParams = params['type'];

    if (typeFromParams) {
      this.authService.setReportType(typeFromParams);
    }
      console.log("aa:"+this.authService.getReportType)
      this.authService.reportType.subscribe(type => {
        console.log('New Report Type:', type);
        this.loadOrders(type); // pass updated type
      });
    });
     console.log("RR:"+this.reportType);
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

  loadOrders(reportType: string) {
    this.loading = true;
    this.reportType = reportType;
    console.log("loadOrders..."+reportType);

    if (reportType === 'ALL') {
      this.service.getAllOrders('').subscribe(  // Pass empty string or null to get all
        (data) => {
          this.loading = false;
          this.originalOrders = data;
          this.dataSource.data = data;
        },
        (error) => {
          this.loading = false;
          console.error('Error fetching all orders', error);
        }
      );
    } else {
      this.service.getAllOrders(reportType).subscribe(
        (data) => {
          this.loading = false;
          this.originalOrders = data;
          this.dataSource.data = data;
        },
        (error) => {
          this.loading = false;
          console.error('Error fetching filtered orders', error);
        }
      );
    }
  }

  filterByStatus() {
    const allData = this.dataSource.data; // assuming all data is already loaded

    if (this.selectedStatus) {
      this.dataSource.data = allData.filter(order => order.orderStatus === this.selectedStatus);
    } else {
      this.loadOrders('ALL'); // reload full data if cleared
    }
  }

  enableEdit(element: any) {
    this.editRow = {
      orderId: element.orderId,
      paymentRecordId: element.paymentRecordId,
      orderStatus: element.orderStatus
    };
    this.editStatusValue = element.orderStatus; // bind this to dropdown
  }


  save(row: any) {
    this.loading= true;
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

          const reportType = this.authService.getReportType();
            this.loadOrders(reportType);
            this.loading= false;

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

  applyFilter(event: Event) {
    const query = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.searchQuery = query;
    console.log("!:"+this.searchQuery);
    console.log("OO:"+this.originalOrders);
   
    if (!query) {
      // Reset to original list if search is empty
      this.dataSource.data = this.originalOrders;
    } else {
      // Filter from original list (not from already filtered data)
      this.dataSource.data = this.originalOrders.filter((order: any) => {
        return order.orderId.toString().toLowerCase().includes(query);
      });
    }
 
    if (this.paginator) {
      this.paginator.firstPage();
    }
  }  
}

