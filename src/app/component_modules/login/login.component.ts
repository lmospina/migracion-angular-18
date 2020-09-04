import { Component, OnInit } from '@angular/core';
import { WsLoginService } from '../../services/user/ws-login.service';
import { Router } from "@angular/router";
import { DftAlertMessageOneBtnComponent } from '../../component_utilities/dft-alert-message-one-btn/dft-alert-message-one-btn.component';
import { MatDialog } from '@angular/material/dialog';

import { CambiarPasswordComponent } from '../../component_utilities/cambiar-password/cambiar-password.component';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  constructor(private WsLoginService: WsLoginService, private router: Router, public dialog: MatDialog) { }

  usuario = "mauricio.barrios";
  password = "123456";

  openDialog(): void {
    const dialogRef = this.dialog.open(CambiarPasswordComponent, {
      width: '350px',
      data: { name: "ejemplo", animal: "ejemplo" },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('Se cerró el dialogo -----------------');
      //this.animal = result;
    });
  }

  async doLogin() {
    //muestra el loader
    this.WsLoginService.showLoader();
    //realiza la petición
    const login = await this.WsLoginService.doLogin(this.usuario, this.password);
    const respuestaLogin = await Promise.resolve(login);
    //oculta el loader
    this.WsLoginService.hideLoader();

    //renderiza el layout dependiendo de si la respuesta es o no exitosa
    if (!respuestaLogin.error) {
      console.log("RESPUESTA DE LOGIN ", respuestaLogin.payload);
      this.successLogin()
    } else {
      this.errorLogin(respuestaLogin.payload);
    }
  }

  successLogin() {
    this.irPaginaInicial("reportes/#/Sismed");
    //Obtiene las empresas
    //this.WsLoginService.obtenerEmpresasUsuario();
    /*this.loggedIn = true;
    this.#sidenav.open();*/
  }

  errorLogin(mensajeError: any) {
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




  /*async doLogin() {
    //muestra el loader
    this.WsLoginService.showLoader();
    //realiza la petición
    const login = await this.WsLoginService.doLogin(this.usuario, this.password);
    const respuestaLogin = await Promise.resolve(login);
    //oculta el loader
    this.WsLoginService.hideLoader();

    //renderiza el layout dependiendo de si la respuesta es o no exitosa
    if (!respuestaLogin.error) {
      console.log("RESPUESTA DE LOGIN ", respuestaLogin.payload);
      this.successLogin()
    } else {
      this.errorLogin(respuestaLogin.payload);
    }
  }*/



  async enviarClaveTemporal() {
    //genera una contraseña temporal de acceso y la envía al usuario a su correo electronico
    //muestra el loader
    this.WsLoginService.showLoader();
    //realiza la petición
    const enviarClaveTemporal = await this.WsLoginService.enviarClaveTemporal(this.usuario);
    //const respuestaEnviarClaveTemporal = await Promise.resolve(enviarClaveTemporal);

    console.log("espera a que se resuelva ...");
    console.log(enviarClaveTemporal);
    console.log("----------------------ABAJO RESPUESTA PROMISE ALL-----------------------");
    //console.log(respuestaEnviarClaveTemporal);
    console.log("----------------------ARRIBA RESPUESTA PROMISE ALL-----------------------");
    //const respuestaLogin = await Promise.resolve(login);
    //oculta el loader
    this.WsLoginService.hideLoader();

    //renderiza el layout dependiendo de si la respuesta es o no exitosa
    if (!enviarClaveTemporal.error) {
      console.log("RESPUESTA DE LOGIN ", enviarClaveTemporal.payload);
      //this.successLogin()
      //alert("consulte la clave temporal en su correo y acceda ingresándola en el campo contraseña")
      this.alertaGenerica("",enviarClaveTemporal.payload);
    } else {
      console.log("respuesta de error ", enviarClaveTemporal);
      this.alertaGenerica("Error!!", enviarClaveTemporal.payload);
    }
  }

  alertaGenerica(titulo, mensaje: string){
    this.dialog.open(DftAlertMessageOneBtnComponent,
      {
        /*width: "330px",
        height: "400px",*/
        disableClose: true,
        data: {
          titulo: titulo,
          mensaje: mensaje
        }
      }
    );
  }

  public irPaginaInicial(url) {
    this.router.navigate([url]).then((e) => {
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
