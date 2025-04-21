import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FooterComponent } from '../footer/footer.component';
import { NavbarComponent } from '../navbar/navbar.component';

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
  firstName = '';
  email = '';
  phone = '';
  

  // cart = [
  //   { name: 'Product A', sku: 101, price: 25.00, quantity: 1 },
  //   { name: 'Product B', sku: 102, price: 35.00, quantity: 2 }
  // ];

  cart: any[] = [];
  tax: number = 0;
  shipping: number = 0;

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    const cartData = localStorage.getItem('checkoutCart');
    if (cartData) {
      const parsed = JSON.parse(cartData);
      this.cart = JSON.parse(cartData);
      this.cart = parsed.items;
    this.tax = parsed.tax || 0;
    this.shipping = parsed.shipping || 0;
    }
  }

  getTotalAmount(): number {
    const totalPrice = this.cart.reduce((total, item) => total + item.price * item.quantity, 0);
    return totalPrice+(totalPrice*this.tax/100 )+this.shipping;
  }

  placeOrder() {
    if (this.firstName && this.email && this.phone) {
      const orderPayload = {
        firstName: this.firstName,
        email: this.email,
        phone: this.phone,
        cart: {
          items: this.cart,
          total: this.getTotalAmount(),
          currency: 'USD'
        }
      };
  
      // 🔐 Save for later capture step
      localStorage.setItem('checkoutForm', JSON.stringify(orderPayload));
      localStorage.setItem('checkoutCart', JSON.stringify(this.cart));
  
      this.http.post<any>('http://34.233.136.131:8080/api/paypal/create', orderPayload)
        .subscribe({
          next: (res) => {
            const approvalLink = res.approvalUrl;
            if (approvalLink) {
              window.location.href = approvalLink;
            } else {
              alert('Failed to generate PayPal approval URL.');
            }
          },
          error: (error) => {
            alert('Something went wrong while creating the PayPal order.');
          }
        });
    } else {
      alert('Please fill in all the required fields.');
    }
  }
  
}
