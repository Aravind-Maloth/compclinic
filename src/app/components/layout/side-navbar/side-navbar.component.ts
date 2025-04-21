import { CommonModule } from '@angular/common';
import { Component ,ElementRef, HostListener} from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatExpansionModule } from '@angular/material/expansion';

@Component({
  selector: 'app-side-navbar',
  imports: [
    CommonModule,
    MatSidenavModule,
    MatListModule,
    RouterModule,
    MatIconModule,
    MatExpansionModule,
  ],
  templateUrl: './side-navbar.component.html',
  styleUrl: './side-navbar.component.css'
})
export class SideNavbarComponent {
  isReportsOpen = false;

  constructor(private _eref: ElementRef) {}

  toggleReportsDropdown() {
    this.isReportsOpen = !this.isReportsOpen;
  }
   // Listen for clicks on the whole document
   @HostListener('document:click', ['$event'])
   handleClickOutside(event: Event) {
     if (!this._eref.nativeElement.contains(event.target)) {
       this.isReportsOpen = false;
     }
   }

   closeReportsDropdown() {
    this.isReportsOpen = false;
  }

}
