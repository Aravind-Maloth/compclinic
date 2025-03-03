import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private userNameSubject = new BehaviorSubject<string | null>(null);
  userName$ = this.userNameSubject.asObservable(); // Observable to share user name

  setUserName(name: string) {
    console.log("username:"+name);
    this.userNameSubject.next(name);
    console.log("userNameSubject:"+this.userNameSubject);
  }

  getUserName(): string | null {
    return this.userNameSubject.value;
  }

  clearUser() {
    this.userNameSubject.next(null);
  }
}
