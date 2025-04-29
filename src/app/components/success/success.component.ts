import { animate, style, transition, trigger } from '@angular/animations';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { StorageService } from '../../services/StorageService.service';

@Component({
  selector: 'app-success',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FooterComponent,
    NavbarComponent

  ],
  templateUrl: './success.component.html',
  styleUrls: ['./success.component.css'],


})
export class SuccessComponent  implements OnInit{
  orderId: string = '';
  paymentStatus: string = '';
  payerEmail: string = '';
  payerName: string = '';
  amount: string = '';
  paymentTime: string = '';
  firstName: string = '';
  email: string = '';
  phone: string = '';
  isLoading: boolean = true;
  isCancelled: boolean = false;
  cartItems:any;
  showItems = false;
  isShareOpen = false;

  constructor(private route: ActivatedRoute, private http: HttpClient, private router: Router,
              private storageService: StorageService
  ) {}

  ngOnInit(): void {

    this.route.queryParams.subscribe((params) => {
      const token = params['token'];
      const status = params['status'];

      if (status === 'cancelled') {
        this.isCancelled = true;
        this.paymentStatus = 'CANCELLED';
        this.isLoading = false;
        return;
      }

      const storedForm = localStorage.getItem('checkoutForm');
      if (token && storedForm) {
        const formData = JSON.parse(storedForm);
        this.firstName = formData.firstName;
        this.email = formData.email;
        this.phone = formData.phone;

        const capturePayload = {
          orderId: token,
          firstName: formData.firstName,
          email: formData.email,
          phone: formData.phone,
          address : formData.address,
          cart: formData.cart || {
            items: JSON.parse(localStorage.getItem('checkoutCart') || '[]'),
            total: 0,
            currency: 'USD'
          }
        };

        this.http.post<any>('http://34.233.136.131:8080/api/paypal/capture', capturePayload)
          .subscribe({
            next: (res) => {
              console.log('PayPal Capture Response:', res);
              this.orderId = res.orderId;
              this.paymentStatus = res.status;
              this.payerEmail = res.payerEmail;
              this.payerName = res.payerName;
              this.amount = res.amount;
              this.paymentTime = res.paymentTime;
              this.isLoading = false;

              this.http
              .get<any>(`http://34.233.136.131:8080/api/paypal/order/${res.orderId}`)
              .subscribe({
                next: (data) => {
                  console.log("✅ Ordered items loaded:", data);
                  this.paymentTime = data?.updatedAt;
                  console.log("✅ Time:", data?.updatedAt);
                  this.amount=data?.amount;
                  this.cartItems = data?.items || [];
                },
                error: (err) => {
                  console.error('❌ Failed to load cart items:', err);
                },
              });
              // Clean up stored form
              localStorage.removeItem('checkoutForm');
              localStorage.removeItem('checkoutCart');
            },
            error: (err) => {
              console.error('❌ Capture Error:', err);
              this.paymentStatus = 'FAILED';
              this.isLoading = false;
            },
          });
      } else {
        console.warn("❌ No token or checkoutForm in localStorage");
        this.paymentStatus = 'FAILED';
        this.isLoading = false;
      }
    });
    this.storageService.set('productids', '0');
  }

  toggleItems() {
    this.showItems = !this.showItems;
  }

  toggleShare() {

    this.isShareOpen = !this.isShareOpen;

  }
 
buildMessage(): string {

    let message = `🎉 Payment Successful!\n\n`;

    message += `👤 Name: ${this.payerName}\n`;

    message += `📧 Email: ${this.payerEmail}\n`;

    message += `📅 Date: ${new Date(this.paymentTime).toLocaleString()}\n`;

    message += `💵 Amount: $${this.amount}\n`;

    message += `🧾 Order ID: ${this.orderId}\n\n`;

    if (this.cartItems && this.cartItems.length > 0) {

      this.cartItems.forEach((item: any) => {

      });

    }


    return message;

  }


  shareOnWhatsApp() {

    const message = this.buildMessage();

    const encoded = encodeURIComponent(message.trim());

    const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);

    const shareUrl = isMobile

      ? `https://wa.me/?text=${encoded}`

      : `https://web.whatsapp.com/send?text=${encoded}`;

    window.open(shareUrl, '_blank');

  }

  shareViaGmail() {

    const recipient = this.payerEmail;

    const subject = '🧾 Your Payment Receipt - Order Confirmation';

    const body = this.buildMessage();

    const mailtoUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.open(mailtoUrl, '_blank');

  }

 
}
