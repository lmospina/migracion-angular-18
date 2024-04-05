import { Component, OnInit } from '@angular/core';
import  ComunicacionesService  from '../../services/comunicaciones.service';
import { Router } from "@angular/router";
import { DftAlertMessageOneBtnComponent } from '../../component_utilities/dft-alert-message-one-btn/dft-alert-message-one-btn.component';
import { MatDialog } from '@angular/material/dialog';
import ApiRoutes from '../../lib/API_routes';

import { CambiarPasswordComponent } from '../../component_utilities/cambiar-password/cambiar-password.component';
import { environment } from 'src/environments/environment';
import { toJSDate } from '@ng-bootstrap/ng-bootstrap/datepicker/ngb-calendar';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  constructor(private comunicacionesService: ComunicacionesService, private router: Router, public dialog: MatDialog) { }

  usuario = (environment.production ==false)?"mauricio.barrios":"";;
  password = (environment.production ==false)?"123.*":"";

  cambiarPasswordDesdeLogin(){
    if(this.usuario != ""){
      //si escribió el número de usuario
      //enviar la contraseña al usuario y abrir el modal para que la envíe
      //(a no ser de que no se le encuentre el correo a ese usuario, en ese caso muestre alerta con error)
      this.enviarClaveTemporal(true)
    }else{
      //mostrar alerta que diga que debe escribir el nombre del usuario para que se envíe el código a su correo
      this.alertaGenerica("Información Faltante...","Debes escribir tu nombre de usuario para poder enviar a tu correo tu clave temporal");
    }
  }

  openDialogCambiarPassword(): void {
    const dialogRef = this.dialog.open(CambiarPasswordComponent, {
      width: '350px',
      data: { username: this.usuario, password: this.password },
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('Se cerró el dialogo -----------------');
      //this.animal = result;
    });
  }

  async doLogin() {
    //muestra el loader
    this.comunicacionesService.showLoader(); // volver activar 
    //realiza la petición
    const respuestaLogin = await this.comunicacionesService.postRequest(ApiRoutes.authentication.login, { userName: this.usuario, password: this.password, device: 'web', appId: 'dusoft-web'});
    console.log('login :::::::::::::', respuestaLogin);
    // const respuestaLogin = await Promise.resolve(login);
    //oculta el loader
    console.log("No entro", this.usuario);
    this.comunicacionesService.hideLoader(); // volver activar 

    //renderiza el layout dependiendo de si la respuesta es o no exitosa
    if (!respuestaLogin.error) {
      console.log("RESPUESTA DE LOGIN ", respuestaLogin.payload);
      this.comunicacionesService.loginExitoso(respuestaLogin);
      this.successLogin()
    } else {
      this.errorLogin(respuestaLogin.msg  || respuestaLogin.payload);
    }
  }

  successLogin() {
    this.irPaginaInicial("home/Dashboard");
    console.log("successLogin ------------------- ");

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
          mensaje: mensajeError || 'Se ha generado un error al iniciar sesión',
          buttons: {
            cancel: false,
            confirm: false,
            info: true
          }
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



  async enviarClaveTemporal(cambiarPassword: boolean = false) {
    //genera una contraseña temporal de acceso y la envía al usuario a su correo electronico
    //muestra el loader
    this.comunicacionesService.showLoader();
    //realiza la petición
    const enviarClaveTemporal = await this.comunicacionesService.enviarClaveTemporal(this.usuario);
     //oculta el loader
    this.comunicacionesService.hideLoader();

    //renderiza el layout dependiendo de si la respuesta es o no exitosa
    if (!enviarClaveTemporal.error) {
      console.log("RESPUESTA DE LOGIN ", enviarClaveTemporal.payload);
      if(cambiarPassword){
        this.openDialogCambiarPassword();
      }else{
        this.alertaGenerica("",enviarClaveTemporal.payload);
      }
    } else {
      console.log("respuesta de error ", enviarClaveTemporal);
      this.alertaGenerica("Error!!", enviarClaveTemporal.payload);
    }
  }



  alertaGenerica(titulo: string, mensaje: string){
    this.dialog.open(DftAlertMessageOneBtnComponent,
      {
        /*width: "330px",
        height: "400px",*/
        disableClose: true,
        data: {
          titulo: titulo,
          mensaje: mensaje,
          buttons: {
            cancel: false,
            confirm: false,
            info: true
          }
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
