import { Component, OnInit } from '@angular/core';
import { WsLoginService } from '../../services/user/ws-login.service';
import { Router } from "@angular/router";
import { DftAlertMessageOneBtnComponent } from '../../component_utilities/dft-alert-message-one-btn/dft-alert-message-one-btn.component';
import {MatDialog} from '@angular/material/dialog';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  constructor(private WsLoginService : WsLoginService, private router: Router, public dialog: MatDialog) { }

  usuario = "mauricio.barrios";
  password = "123456";

  async doLogin(){
    console.log("DO LOGIN DESDE LOGIN COMPONENT")
    //function that handles login request and layout rendering according to response
    console.log("el usuario: ", this.usuario, " y la contraseña: ", this.password);
    //muestra el loader
    this.WsLoginService.showLoader();
    //realiza la petición
    const login = await this.WsLoginService.doLogin(this.usuario, this.password);
    const respuestaLogin = await Promise.resolve(login);
    //oculta el loader
    console.log("este es el valor de respuesta login, que dirá si fue o no exitoso, si lo es va a product details, sino, debería mostrar una alerta", respuestaLogin);
    console.log(respuestaLogin.payload);
    this.WsLoginService.hideLoader();

    //renderiza el layout dependiendo de si la respuesta es o no exitosa
    if(!respuestaLogin.error){
      console.log("aca debería ir al reporte del sismed");
      this.successLogin()
    }else{
      console.log("acá debería mostrar alerta de error en login");
      //alert(respuestaLogin.payload);
      this.errorLogin(respuestaLogin.payload);
    }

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

  errorLogin(mensajeError : any){
    //update layout in error case
    this.dialog.open(DftAlertMessageOneBtnComponent, 
      {
        /*width: "330px",
        height: "400px",*/
        disableClose: true,
        data: {
          titulo: "Error!!",
          mensaje: mensajeError
        }
      }
    );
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
