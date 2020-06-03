import { Component, OnInit } from '@angular/core';
import { WsLoginService } from '../../services/user/ws-login.service';
import { Router } from "@angular/router";

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  constructor(private WsLoginService : WsLoginService, private router: Router) { }

  usuario = "mauricio.barrios";
  password = "123456";

  async doLogin(){
    console.log("DO LOGIN DESDE LOGIN COMPONENT")
    //function that handles login request and layout rendering according to response
    console.log("el usuario: ", this.usuario, " y la contraseña: ", this.password);
    //muestra el loader
    this.WsLoginService.showLoader();
    const login = await this.WsLoginService.doLogin(this.usuario, this.password);
    const respuestaLogin = Promise.resolve(login);
    //oculta el loader
    this.WsLoginService.hideLoader();
    console.log("no está esperando la respuesta... ");
    //this.successLogin()
  }

  successLogin(){
    //update layout in success case
    //console.log("acá cambias la variable del login en app y seteas las clases a usar");
    //console.log("el logguedIn del service ", this.WsLoginService.getLoggedIn());
    this.gotoProductDetails("reportes/#/Sismed");
    /*this.loggedIn = true;
    this.#sidenav.open();*/ 
  }

  errorLogin(){
    //update layout in error case
  }

  public gotoProductDetails(url) {
    this.router.navigate([url]).then( (e) => {
      if (e) {
        console.log("Navigation is successful!");
      } else {
        console.log("Navigation has failed!");
      }
    });
}

  ngOnInit(): void {
  }

}
