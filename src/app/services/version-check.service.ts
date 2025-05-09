import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class VersionCheckService {

  private readonly versionUrl = '/assets/version.json';
  private readonly checkInterval = 10 * 60 * 1000; // 10 minutes in milliseconds

  constructor(private http: HttpClient) {}

  public initVersionCheck(): void {
    this.checkVersion();

    setInterval(() => {
      this.checkVersion();
    }, this.checkInterval);
  }

  private checkVersion(): void {
    this.http.get<{ version: string }>(this.versionUrl).subscribe({
      next: (data) => {
        const latestVersion = data.version;
        const storedVersion = localStorage.getItem('app_version');
  
        if (storedVersion && storedVersion !== latestVersion) {
          console.warn(' App version changed. Preserving cart and reloading...');
  
          //  Step 1: Preserve important data
          const productIds = localStorage.getItem('productids');
          const cartData = localStorage.getItem('checkoutCart');
  
          
          //  Instead, remove only unwanted keys if needed
          Object.keys(localStorage).forEach(key => {
            if (!['productids', 'checkoutCart'].includes(key)) {
              localStorage.removeItem(key);
            }
          });
  
          //  Step 2: Restore preserved values (redundant if you didn’t delete them, but safe)
          if (productIds) {
            localStorage.setItem('productids', productIds);
          }
          if (cartData) {
            localStorage.setItem('checkoutCart', cartData);
          }
  
          //  Step 3: Set new version and reload
          localStorage.setItem('app_version', latestVersion);
          window.location.reload();
        } else if (!storedVersion) {
          localStorage.setItem('app_version', latestVersion);
        }
      },
      error: (err) => {
        console.error(' Version check failed:', err);
      }
    });
  }
  
}
