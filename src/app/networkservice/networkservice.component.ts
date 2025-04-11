import { Component } from '@angular/core';
import { FooterComponent } from "../components/footer/footer.component";
import { NavbarComponent } from "../components/navbar/navbar.component";

@Component({
  selector: 'app-networkservice',
  imports: [FooterComponent, NavbarComponent],
  templateUrl: './networkservice.component.html',
  styleUrl: './networkservice.component.css'
})
export class NetworkserviceComponent {

}
