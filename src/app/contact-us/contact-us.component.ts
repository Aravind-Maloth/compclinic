import { Component } from '@angular/core';
import { NavbarComponent } from "../components/navbar/navbar.component";
import { FooterComponent } from "../components/footer/footer.component";
import { FormsModule } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-contact-us',
  imports: [NavbarComponent, FooterComponent,FormsModule],
  templateUrl: './contact-us.component.html',
  styleUrl: './contact-us.component.css'
})
export class ContactUsComponent {
  agreed: boolean = false;

  constructor(
       private snackBar: MatSnackBar,
  ){}
  onSubmit() {
    if (this.agreed) {
      // handle submission
    } else {
     
      const snackBarRef = this.snackBar.open('Please accept the terms.', 'Ok', {

        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['snackbar-success']
      });

    }
  }
}
