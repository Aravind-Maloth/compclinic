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
  displayedColumns: string[] = ['order', 'product', 'payment', 'status', 'actions'];
  dataSource = new MatTableDataSource<any>();
  editRow: any = null;
  statusOptions: string[] = ['Delivered', 'Shipped', 'Processing', 'Pending'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  constructor(private dialog: MatDialog) {}
  ngOnInit(): void {
    this.dataSource.data = [
      { order: '001', product: 'Product A', payment: 'Paid', status: 'Delivered' },
      { order: '002', product: 'Product B', payment: 'Pending', status: 'Shipped' },
      { order: '003', product: 'Product C', payment: 'Paid', status: 'Processing' }
    ];
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  edit(row: any) {
  this.editRow = { ...row }; // shallow copy to avoid modifying original directly
}

save(row: any) {
  const index = this.dataSource.data.findIndex(item => item.order === row.order);
  if (index > -1) {
    this.dataSource.data[index].status = this.editRow.status;
    this.dataSource._updateChangeSubscription(); // force update
  }
  this.editRow = null;
}

cancel() {
  this.editRow = null;
}
openProductDetails(element: any): void {
  this.dialog.open(ProductOrderDetailsComponent, {
    width: '750px',
    height:'360px',
    data: {
      order: 'ORD-123',
      product: 'John Doe',
      payment: 'Credit Card',
      status: 'Shipped',
      products: [
        { image: 'assets/images/prod1.jpg', name: 'Keyboard', quantity: 2, price: 50 },
        { image: 'assets/images/prod2.jpg', name: 'Mouse', quantity: 1, price: 25 }
      ]
    },
  });
}



}
