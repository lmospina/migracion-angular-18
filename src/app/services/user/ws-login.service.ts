import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WsLoginService {

  private loggedInSource = new BehaviorSubject<boolean>(false);

  loggedIn = this.loggedInSource.asObservable();

  constructor() { }

  doLogin(){
    console.log("no lo está cambiando?");
    this.loggedInSource.next(true);
  }

  logout(){
    console.log("loggout done ",this.loggedIn);
    this.loggedInSource.next(false);
  }

  getLoggedIn(){
    return this.loggedIn;
  }

}
