import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";
 import * as localForage from "localforage";
@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private cartCountSubject: BehaviorSubject<number> = new BehaviorSubject<number>(0);
  public cartCount$ = this.cartCountSubject.asObservable();

  constructor() {
    this.initializeCartCount();

    //  Listen for storage updates across tabs
    window.addEventListener('storage', (event) => {
      if (event.key === 'productids') {
        this.updateCartCount();
      }
    });
  }

  //  Async-safe get method
  async get(key: string): Promise<string | null> {
    const fromLocal = localStorage.getItem(key);
    if (fromLocal !== null) return fromLocal;

    const fromForage = await localForage.getItem<string>(key);
    if (fromForage !== null) {
      localStorage.setItem(key, fromForage); // sync local cache
    }
    return fromForage ?? null;
  }

  //  Async-safe set method
  async set(key: string, value: string): Promise<void> {
    localStorage.setItem(key, value);
    await localForage.setItem(key, value);

    if (key === 'productids') {
      const parsed = JSON.parse(value);
      const count = Array.isArray(parsed) ? parsed.length : 0;
      this.cartCountSubject.next(count);
    }
  }

  //  Remove key from storage
  async remove(key: string): Promise<void> {
    localStorage.removeItem(key);
    await localForage.removeItem(key);

    if (key === 'productids') {
      this.cartCountSubject.next(0);
    }
  }

  //  Update cart count manually (e.g., after reloading)
  updateCartCount(): void {
    const stored = localStorage.getItem('productids');
    if (stored) {
      const parsed = JSON.parse(stored);
      const count = Array.isArray(parsed) ? parsed.length : 0;
      this.cartCountSubject.next(count);
    } else {
      this.cartCountSubject.next(0);
    }
  }

  //  Called once from constructor (not awaited)
  private async initializeCartCount(): Promise<void> {
    const stored = localStorage.getItem('productids') ??
                   await localForage.getItem<string>('productids');
    if (stored) {
      const parsed = JSON.parse(stored);
      const count = Array.isArray(parsed) ? parsed.length : 0;
      this.cartCountSubject.next(count);
    } else {
      this.cartCountSubject.next(0);
    }
  }
}