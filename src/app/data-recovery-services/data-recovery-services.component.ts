import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from "../components/navbar/navbar.component";
import { FooterComponent } from "../components/footer/footer.component";

@Component({
  selector: 'app-data-recovery-services',
  standalone: true,   // ✅ Required for standalone components
  imports: [CommonModule, NavbarComponent, FooterComponent],   // ✅ Import Angular common module
  templateUrl: './data-recovery-services.component.html',
  styleUrls: ['./data-recovery-services.component.css']
})
export class DataRecoveryServicesComponent { }
