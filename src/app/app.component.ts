import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TopNavbarComponent } from './components/layout/top-navbar/top-navbar.component'; // Adjust path as necessary
import { Router, NavigationEnd } from '@angular/router';
import { VersionCheckService } from './services/version-check.service';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet,TopNavbarComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'comclinic-laptop-store';
  constructor(private router: Router,private versionCheckService: VersionCheckService) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        window.scrollTo({ top: 0, behavior: 'smooth' }); // Smooth scroll to top
      }
    });
  }

  ngOnInit(): void {
    this.versionCheckService.initVersionCheck(); 
  }
}
