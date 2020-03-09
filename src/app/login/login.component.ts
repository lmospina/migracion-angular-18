import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {

  doLogin(){
    //function that handles login request and layout rendering according to response
    this.successLogin()
  }

  successLogin(){
    //update layout in success case
    /*this.loggedIn = true;
    this.#sidenav.open();*/ 
  }

  errorLogin(){
    //update layout in error case
  }

  constructor() { }

  ngOnInit(): void {
  }

}
