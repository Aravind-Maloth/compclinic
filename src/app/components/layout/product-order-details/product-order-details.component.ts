import { Component ,Inject} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-order-details',
  imports: [  MatDialogModule,
    CommonModule,
    MatButtonModule,
    MatTableModule
  ],
  templateUrl: './product-order-details.component.html',
  styleUrl: './product-order-details.component.css'
})
export class ProductOrderDetailsComponent {
  productColumns: string[] = ['image', 'name', 'quantity', 'price'];

  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}


}
