import { Component } from '@angular/core';
import { FooterComponent } from "../components/footer/footer.component";
import { NavbarComponent } from "../components/navbar/navbar.component";

@Component({
  selector: 'app-ipad-rep',
  imports: [FooterComponent, NavbarComponent],
  templateUrl: './ipad-rep.component.html',
  styleUrl: './ipad-rep.component.css'
})
export class IpadRepComponent {

}
