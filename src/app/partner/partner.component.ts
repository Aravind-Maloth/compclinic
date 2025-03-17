import { Component } from '@angular/core';
import { FooterComponent } from "../components/footer/footer.component";
import { NavbarComponent } from "../components/navbar/navbar.component";

@Component({
  selector: 'app-partner',
  imports: [FooterComponent, NavbarComponent],
  templateUrl: './partner.component.html',
  styleUrl: './partner.component.css'
})
export class PartnerComponent {

}
