import { Component ,Inject, OnInit} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../../services/product.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-product-order-details',
  imports: [  MatDialogModule,
    CommonModule,
    MatButtonModule,
    MatTableModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './product-order-details.component.html',
  styleUrl: './product-order-details.component.css'
})
export class ProductOrderDetailsComponent implements OnInit{
  productColumns: string[] = ['image', 'name', 'quantity', 'price'];

  orderItemData: any;
  loading: Boolean = false;
  constructor(@Inject(MAT_DIALOG_DATA) public data: any,
               private service: ProductService) {}

  ngOnInit(){
     console.log("PDC:"+this.data);
     this.loadOrders();
  }

  loadOrders() {
    this.loading = true;
    this.service.getOrdersById(this.data).subscribe(
      (data) => {
        this.loading = false;
       console.log("data response:"+JSON.stringify(data));
       this.orderItemData = data;
      },
      (error) => {
        this.loading = false;
        console.error('Error fetching products', error);
      }
    );
  }

}
