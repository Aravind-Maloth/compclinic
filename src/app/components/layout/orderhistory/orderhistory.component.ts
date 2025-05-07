import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogActions, MatDialogContent, MatDialogModule, MatDialogTitle } from '@angular/material/dialog';
import { ProductService } from '../../../services/product.service';
import { MatProgressSpinner, MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {  MatSelectModule } from '@angular/material/select';
import {  MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { CommonModule, DatePipe, NgIf } from '@angular/common';
import { MatButton } from '@angular/material/button';

@Component({
  selector: 'app-orderhistory',
  imports: [CommonModule,
    NgIf,
    MatTableModule,
    MatProgressSpinner,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatButton,
    DatePipe,
    MatDialogModule],
  templateUrl: './orderhistory.component.html',
  styleUrl: './orderhistory.component.css'
})
export class OrderhistoryComponent {
  productColumns: string[] = ['orderId', 'status', 'date'];

  loading: Boolean = false;
  orderHistoryInfo: any;
constructor(@Inject(MAT_DIALOG_DATA) public data: any,
               private service: ProductService) {}

    ngOnInit(){
      console.log("PDC:"+this.data);
      this.loadOrders();
  }

  loadOrders() {
    this.loading = true;
    this.service.getOrderHistoryById(this.data).subscribe(
      (data) => {
        this.loading = false;
        console.log("data response:"+JSON.stringify(data));
        this.orderHistoryInfo = data;
      },
      (error) => {
        this.loading = false;
        console.error('Error fetching products', error);
      }
    );
  }
}
