// import { Injectable } from "@angular/core";

// @Injectable({
//     providedIn: 'root'
// })
// export class StorageService {

//   constructor() { }
//   get(key: string): string | null {
//     return localStorage.getItem(key);
//   }

//   set(key: string, value: string): void {
//     localStorage.setItem(key, value);
//   }

//   remove(key: string): void {
//     localStorage.removeItem(key);
//   }
// }

import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private cartCountSubject: BehaviorSubject<number>;
  cartCount$; // Will be assigned in the constructor

  constructor() {
    const initialCount = this.getCartCount();
    this.cartCountSubject = new BehaviorSubject<number>(initialCount);
    this.cartCount$ = this.cartCountSubject.asObservable(); // ✅ expose observable safely
  }

  get(key: string): string | null {
    return localStorage.getItem(key);
  }

  set(key: string, value: string): void {
    localStorage.setItem(key, value);

    if (key === 'productids') {
      const parsed = JSON.parse(value);
      const count = Array.isArray(parsed) ? parsed.length : 0;
      this.cartCountSubject.next(count);
    }
  }

  remove(key: string): void {
    localStorage.removeItem(key);

    if (key === 'productids') {
      this.cartCountSubject.next(0);
    }
  }

  private getCartCount(): number {
    const productIds = this.get('productids');
    if (productIds) {
      const parsed = JSON.parse(productIds);
      return Array.isArray(parsed) ? parsed.length : 0;
    }
    return 0;
  }

  updateCartCount(): void {
    this.cartCountSubject.next(this.getCartCount());
  }
}
