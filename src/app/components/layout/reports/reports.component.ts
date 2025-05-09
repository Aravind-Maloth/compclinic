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
import { OrderhistoryComponent } from '../orderhistory/orderhistory.component';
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
  statusOptions: string[] = ['NEW', 'PENDING', 'CANCELLED','DELIVERED','ALL'];
  updateOptions: string[] = ['NEW', 'PENDING', 'CANCELLED','DELIVERED'];
  reportType: string = '';
  isDropdownOpen: boolean = false;
  editStatusValue: string = '';
  loading: boolean = false;
  selectedStatus: string = '';
  searchQuery: string = '';
  originalOrders: any[] = [];
  fromDate: string = '';
  toDate: string = '';
  dateError: string = '';
  reportAll: string = 'ALL';
  filteredOrders: any;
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
    this.selectedStatus='';
    this.fromDate = '';
    this.toDate = '';
    this.route.queryParams.subscribe(params => {
      const typeFromParams = params['type'];

    if (typeFromParams) {
      this.authService.setReportType(typeFromParams);
    }

    const reportType = typeFromParams || localStorage.getItem('reportType');

    if (reportType) {
      
      this.loadOrders(reportType);
    }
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

  loadOrders(reportType: string) {
    this.searchQuery = '';
    this.fromDate = '';
    this.toDate = '';
    this.dateError = '';
    this.loading = true;
    this.reportType = reportType;
    console.log("loadOrders..."+reportType);

    if (reportType === 'ALL') {
      this.service.getAllOrderReports().subscribe(  
        (data) => {
          this.selectedStatus = 'ALL';
          this.loading = false;
          this.originalOrders = data;
          this.filteredOrders = data;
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
          this.filteredOrders = data;
          this.dataSource.data = data;
        },
        (error) => {
          this.loading = false;
          console.error('Error fetching filtered orders', error);
        }
      );
    }
  }

  enableEdit(element: any) {
    this.editRow = {
      orderId: element.orderId,
      paymentRecordId: element.paymentRecordId,
      orderStatus: element.orderStatus
    };
    this.editStatusValue = element.orderStatus;
  }


  save(row: any) {
    this.loading= true;
    const id = localStorage.getItem('adminId');
    const adminId = parseInt(id ?? '0');
     console.log("os:"+row.purchaseOrderId)
      this.service.updateOrderStatus(row.paymentRecordId, this.editStatusValue,adminId).subscribe({
        next: (res) => {
          this.loading=false;
          console.log('Order status updated successfully');
          this.snackBar.open('Order status updated successfully', 'Dismiss', {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['snackbar-warning']
          });

          const reportType = this.authService.getReportType() != '' ? this.authService.getReportType() : localStorage.getItem('reportType') ?? '' ;
            this.loadOrders(reportType);
            this.loading= false;

        },
        error: (err) => {
          this.loading=false;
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
    this.searchQuery = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.applyFilterWithQuery();
  }  

  applyFilterWithQuery(): void {
    if (!this.filteredOrders) return;
  
    if (!this.searchQuery) {
      this.dataSource.data = this.filteredOrders;
    } else {
      this.dataSource.data = this.filteredOrders.filter((order: any) =>
      order.orderId.toString().toLowerCase().includes(this.searchQuery) ||
      order.firstName.toString().toLowerCase().includes(this.searchQuery) 
    );
    }
  
    if (this.paginator) {
      this.paginator.firstPage();
    }
  }
  applyFilters(): void {
    this.dateError = '';
    
    const reportType = this.authService.getReportType() != '' ? this.authService.getReportType() : localStorage.getItem('reportType') ?? '';

    if(reportType ==='ALL' && this.selectedStatus !=='ALL'){
   
      if(this.selectedStatus === ''){
        this.dateError = 'Please Select Status';
        return;
      }
      if ((this.fromDate && !this.toDate) || (!this.fromDate && this.toDate)) {
        this.dateError = 'Please select both From Date and To Date.';
        return;
      }
      
    } else if(reportType ==='ALL' && this.selectedStatus ==='ALL'){
      console.log("else if.......s")
    if ((this.fromDate && !this.toDate) || (!this.fromDate && this.toDate)) {
      this.dateError = 'Please select both From Date and To Date.';
      return;
    }
    if(!this.fromDate && !this.toDate){
      this.loading = true;
    this.dataSource.data  = this.originalOrders;
    this.loading = false;
    return;
    }
  }
  else {
    if ((!this.fromDate && !this.toDate) || (this.fromDate && !this.toDate) || (!this.fromDate && this.toDate)) {
      this.dateError = 'Please select both From Date and To Date.';
      return;
    }
  }
  
  if (this.fromDate && this.toDate) {
      const from = new Date(this.fromDate);
      const to = new Date(this.toDate);

      if (from > to) {
        this.dateError = 'From Date cannot be after To Date.';
        return;
      }
    }
  
  
  this.filterDataByDateRange(); 
  }

  filterDataByDateRange(): void {
    this.loading = true;
    const reportType = this.authService.getReportType() != '' ? this.authService.getReportType() : localStorage.getItem('reportType') ?? '';
    if(reportType !=='ALL'){
      this.selectedStatus = reportType;
    } 
    const formattedFromDate = this.fromDate ? this.fromDate + 'T00:00:00' : '';
    const formattedToDate = this.toDate ? this.toDate + 'T23:59:59' : '';
    this.service.getOrdersByDateAndStatus(this.selectedStatus,formattedFromDate,formattedToDate).subscribe(
      (data)=>{
        this.filteredOrders = data;
        this.dataSource.data = data;
        this.applyFilterWithQuery();
        this.loading = false;
      },
      (error)=>{
        this.loading = false;
        console.log("error:"+error);
      }
    )
  }

  clearFilters(): void{
    this.searchQuery = '';
    this.fromDate = '';
    this.toDate = '';
    this.dateError = '';
    const reportType = this.authService.getReportType() !=='' ? this.authService.getReportType() : localStorage.getItem('reportType') ?? '';
    this.loadOrders(reportType);
  }

  openOrderHistory(element: any): void {
    this.dialog.open(OrderhistoryComponent, {
      width: '750px',
      height: '360px',
      data: element
    });
  }
}

