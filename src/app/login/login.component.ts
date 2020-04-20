import { Component, OnInit } from '@angular/core';
import { WsLoginService } from '../services/user/ws-login.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  constructor(private WsLoginService : WsLoginService) { }

  doLogin(){
    //function that handles login request and layout rendering according to response
    this.WsLoginService.doLogin();
    this.successLogin()
  }

  successLogin(){
    //update layout in success case
    console.log("acá cambias la variable del login en app y seteas las clases a usar");
    console.log("el logguedIn del service ", this.WsLoginService.getLoggedIn());
    /*this.loggedIn = true;
    this.#sidenav.open();*/ 
  }

  errorLogin(){
    //update layout in error case
  }



  ngOnInit(): void {
  }

}
