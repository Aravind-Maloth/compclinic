import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FooterComponent } from '../footer/footer.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { MatSnackBar } from '@angular/material/snack-bar';

declare var paypal: any;

@Component({
  selector: 'app-checkout-new',
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    FooterComponent,
    NavbarComponent
  ],
  templateUrl: './checkout-new.component.html',
  styleUrl: './checkout-new.component.css'
})
export class CheckoutNewComponent implements OnInit {
  paypalEnabled: boolean = false;
  address: string = '';
  phoneError: string = '';
  countryCode: string = '+91';
  firstName = '';
  email = '';
  phone = '';

  cart: any[] = [];
  tax: number = 0;
  shipping: number = 0;
  navigate:any;

  constructor(private http: HttpClient, private router: Router,
     private route: ActivatedRoute,  private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.navigate = params['navigate'];
    });

    if (this.navigate === 'cartList') {
      const cartData = localStorage.getItem('checkoutCart');
      if (cartData) {
        const parsed = JSON.parse(cartData);
        this.cart = Array.isArray(parsed.items) ? parsed.items : [];
        this.tax = parsed.tax || 0;
        this.shipping = parsed.shipping || 0;
      }

      this.getTotalAmount("cartList");

    } else {
      const cartItem = localStorage.getItem('checkoutId');
      if (cartItem) {
        this.cart = [JSON.parse(cartItem)];
      }
      this.getTotalAmount("Home");
    }
  }


  getTotalAmount(input: string): number {
    if (input === 'cartList') {
      const totalPrice = this.cart.reduce((total, item) => total + item.price * item.quantity, 0);
      const totalValue  = totalPrice+(totalPrice*this.tax/100 ) + this.shipping;
      return totalValue.toFixed(2);
    } else if (input === 'tax') {
      const totalPrice = this.cart.reduce((total, item) => total + item.price * item.quantity, 0);
      const total = totalPrice*6.625/100;
      return parseFloat(total.toFixed(2));
    } else {
      if (this.cart.length > 0) {
        const item = this.cart[0];
        return item.totalPrice;
      }
      return 0;
    }
  }

  placeOrder() {
    if (this.firstName && this.email && this.phone) {
      const orderPayload = {
        firstName: this.firstName,
        email: this.email,
        phone: this.countryCode + this.phone,
        address: this.address,
        cart: {
          items: this.cart,
          total: this.navigate ==='Home' ? this.getTotalAmount("Home") : this.getTotalAmount("cartList"),
          currency: 'USD'
        }
      };


      localStorage.setItem('checkoutForm', JSON.stringify(orderPayload));
      localStorage.setItem('checkoutCart', JSON.stringify(this.cart));

      this.http.post<any>('http://34.233.136.131:8080/api/paypal/create', orderPayload)
        .subscribe({
          next: (res) => {
            const approvalLink = res.approvalUrl;
            if (approvalLink) {
              window.location.href = approvalLink;
            } else {
              // alert('Failed to generate PayPal approval URL.');
              this.snackBar.open('Failed to generate PayPal approval URL.', 'Dismiss', {
                horizontalPosition: 'center',
                verticalPosition: 'top',
              });
            }
          },
          error: (error) => {
            const errorMessage = error.error?.message+'Click ok to redirect to home page' || 'Something went wrong while creating the PayPal order.';
            this.snackBar.open(errorMessage, 'Dismiss', {
              horizontalPosition: 'center',
              verticalPosition: 'top',
            });
     
            if (error.error?.redirectUrl) {
              window.location.href = error.error.redirectUrl;
            }
          }
        });
    } else {
      // alert('Please fill in all the required fields.');
      this.snackBar.open('Please fill in all the required fields.', 'Dismiss', {
        horizontalPosition: 'center',
        verticalPosition: 'top',
      });
    }
  }

  getTax(price: number,quantity:number): number{
     const totalPrice = price * quantity * 6.625/100;
     return parseFloat(totalPrice.toFixed(2));
  }

  validatePhone() {
    console.log("validatePhone");
    if (!this.phone) {
      this.phoneError = 'Phone number is required.';
      this.paypalEnabled = false;
      return;
    }
 
    const cleanPhone = this.phone.replace(/\D/g, '');  // Remove everything except digits
    console.log("countrycode:"+this.countryCode);
    if (this.countryCode === '+91') {
      if (/^[6-9]\d{9}$/.test(cleanPhone)) {
        this.phoneError = '';
        this.paypalEnabled = true;   // Correct Indian number
      } else {
        this.phoneError = 'Enter a valid 10-digit Indian mobile number starting with 6-9.';
        this.paypalEnabled = false;
      }
    } else if (this.countryCode === '+1') {
      if (/^[2-9]\d{2}[2-9]\d{6}$/.test(cleanPhone)) {
        this.phoneError = '';
        this.paypalEnabled = true;   // Correct US number
      } else {
        this.phoneError = 'Enter a valid 10-digit US phone number.';
        this.paypalEnabled = false;
      }
    } else {
      this.phoneError = 'Invalid country code selected.';
      this.paypalEnabled = false;
    }
  }
}
