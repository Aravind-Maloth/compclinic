import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EditorModule } from '@tinymce/tinymce-angular';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-tax',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    EditorModule,
  ],
  templateUrl: './tax.component.html',
  styleUrl: './tax.component.css'
})
export class TaxComponent {
  taxForm!: FormGroup;
  isEditing = false;
  loading :boolean =  false;;
  previousValue : any;
  taxId: number=0;

  constructor(
    private fb: FormBuilder,
    private service: ProductService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.taxForm = this.fb.group({
      taxRate: [{ value: '', disabled: true }, [
        Validators.required,
        this.customTaxValidator()
      ]]
    });

    this.fetchTaxRate();
  }

  fetchTaxRate() {
    this.loading = true;
    this.service.getTaxInfo().subscribe(
      (data) => {
        console.log("Data:", data);

        const taxData = data?.[0]; // Get the first object from the array

        if (!taxData) {
          //this.previousValue = 0;
        } else {
          this.taxId = taxData.id;

          const taxValue = parseFloat(taxData.value); // Convert string to number
          this.previousValue = taxValue;

          this.taxForm.patchValue({ taxRate: taxData.value });
        }

        this.loading = false;
      },
      (err) => {
        console.log("error...")
        this.snackBar.open('Failed to load tax rate.', 'Close', {
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['snackbar-success']
        });
        this.loading = false;
      }
    );
  }


  enableEdit() {
    this.isEditing = true;
    this.taxForm.get('taxRate')?.enable();
  }


  submitTaxRate() {
    this.loading =true;
    const taxRateValue = this.taxForm.get('taxRate')?.value;

    if (this.taxForm.invalid) {
      this.loading =false;
      this.snackBar.open('Enter a valid tax rate between 0 and 100 with up to 4 decimal places.', 'Close', {
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['snackbar-success']
      });
      return;
    }

    const newTaxRate = parseFloat(taxRateValue);

    if (isNaN(newTaxRate) || newTaxRate < 0 || newTaxRate >= 100) {
      this.loading =false;
      this.snackBar.open('Tax rate must be a positive number less than 100.', 'Close', {
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['snackbar-success']
      });
      return;
    }

    const decimalPart = taxRateValue.toString().split('.')[1];
    if (decimalPart && decimalPart.length > 4) {
      this.loading =false;
      this.snackBar.open('Tax rate can have a maximum of 4 decimal places.', 'Close', {
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['snackbar-success']
      });
      return;
    }

    const adminIdString = localStorage.getItem('adminId');
    const adminId = adminIdString ? parseInt(adminIdString, 10) : 0;
    if ( this.previousValue === undefined) {

  console.log("If.."+this.previousValue)

  const taxData = {
    name: 'Tax',
    value: newTaxRate,
    admin: adminId !== 0 ? adminId : 0
  };
  this.service.addTax(taxData).subscribe(
    response => {
      this.loading =false;
      this.snackBar.open('Tax rate added successfully..', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['snackbar-success']
      });
      this.isEditing = false;
      this.taxForm.get('taxRate')?.disable();
      this.previousValue = newTaxRate
      this.taxId = response.id;
      setTimeout(() => {
        //window.location.reload();
      }, 3000);
    },
    error => {
      this.loading =false;
      console.error('Error adding tax rate', error);
    }
  );


    } else {

      const taxData = {
        name: 'Tax',
        value: newTaxRate,
        updatedBy: adminId !== 0 ? adminId : 0
      };


      this.service.updateTax(this.taxId, taxData).subscribe(
        response => {
          this.loading =false;
          this.snackBar.open('Tax rate updated successfully.', 'Close', {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['snackbar-success']
          });
          this.isEditing = false;
          this.taxForm.get('taxRate')?.disable();

          setTimeout(() => {
           // window.location.reload();
          }, 3000);
        },
        error => {
          console.log("error:"+JSON.stringify(error));
          this.loading =false;
          console.error('Error updating tax rate', error);
             this.snackBar.open(error.error.text, 'Close', {
            horizontalPosition: 'center',
            verticalPosition: 'top',
            panelClass: ['snackbar-success']
          });
          this.loading = false;

          setTimeout(() => {
            window.location.reload();
          }, 1000);
        }
      );

     // this.fetchTaxRate();
    }
  }

  customTaxValidator() {
    return (control: FormControl) => {
      const value = control.value;
      if (value === null || value === '') return null;

      const num = Number(value);
      const regex = /^\d{1,2}\.\d{1,4}$/;

      if (isNaN(num)) {
        return { notANumber: true };
      }
      if (value.includes('-')) {
        return { negative: true };
      }
      if (!regex.test(value)) {
        return { notDecimal: true };
      }
      if (num >= 100) {
        return { tooHigh: true };
      }

      return null;
    };
  }

}
