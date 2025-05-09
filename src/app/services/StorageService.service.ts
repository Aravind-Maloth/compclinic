import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";
import * as localForage from "localforage";
@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private cartCountSubject: BehaviorSubject<number>;
  cartCount$;

  constructor() {
    this.cartCountSubject = new BehaviorSubject<number>(0);
    this.cartCount$ = this.cartCountSubject.asObservable();

    this.initCartCount(); 

    window.addEventListener('storage', (event) => {
      if (event.key === 'productids') {
        this.updateCartCount();
      }
    });
  }

  async get(key: string): Promise<string | null> {
    const fromLocal = localStorage.getItem(key);
    if (fromLocal !== null) return fromLocal;

    const fromForage = await localForage.getItem<string>(key);
    if (fromForage !== null) {
      localStorage.setItem(key, fromForage); 
    }
    return fromForage ?? null;
  }

  async set(key: string, value: string): Promise<void> {
    localStorage.setItem(key, value);
    await localForage.setItem(key, value);

    if (key === 'productids') {
      const parsed = JSON.parse(value);
      const count = Array.isArray(parsed) ? parsed.length : 0;
      this.cartCountSubject.next(count);
    }
  }

  async remove(key: string): Promise<void> {
    localStorage.removeItem(key);
    await localForage.removeItem(key);

    if (key === 'productids') {
      this.cartCountSubject.next(0);
    }
  }

  private async initCartCount(): Promise<void> {
    const productIdsStr = localStorage.getItem('productids') ??
                          await localForage.getItem<string>('productids');
    if (productIdsStr) {
      const parsed = JSON.parse(productIdsStr);
      const count = Array.isArray(parsed) ? parsed.length : 0;
      this.cartCountSubject.next(count);
    }
  }

  updateCartCount(): void {
    const productIds = localStorage.getItem('productids');
    if (productIds) {
      const parsed = JSON.parse(productIds);
      const count = Array.isArray(parsed) ? parsed.length : 0;
      this.cartCountSubject.next(count);
    } else {
      this.cartCountSubject.next(0);
    }
  }
}