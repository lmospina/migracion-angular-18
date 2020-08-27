import { Component, OnInit } from '@angular/core';
import { WsLoginService } from '../../services/user/ws-login.service';
import { Router } from "@angular/router";
import { DftAlertMessageOneBtnComponent } from '../../component_utilities/dft-alert-message-one-btn/dft-alert-message-one-btn.component';
import {MatDialog} from '@angular/material/dialog';

import { CambiarPasswordComponent } from '../../component_utilities/cambiar-password/cambiar-password.component';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  constructor(private WsLoginService : WsLoginService, private router: Router, public dialog: MatDialog) { }

  usuario = "mauricio.barrios";
  password = "123456";

  openDialog(): void {
    const dialogRef = this.dialog.open(CambiarPasswordComponent, {
      width: '350px',
      data: {name: "ejemplo", animal: "ejemplo"},
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('Se cerró el dialogo -----------------');
      //this.animal = result;
    });
  }

  async doLogin(){
    //muestra el loader
    this.WsLoginService.showLoader();
    //realiza la petición
    const login = await this.WsLoginService.doLogin(this.usuario, this.password);
    const respuestaLogin = await Promise.resolve(login);
    //oculta el loader
    this.WsLoginService.hideLoader();

    //renderiza el layout dependiendo de si la respuesta es o no exitosa
    if(!respuestaLogin.error){
      console.log("RESPUESTA DE LOGIN ", respuestaLogin.payload);
      this.successLogin()
    }else{
      this.errorLogin(respuestaLogin.payload);
    }
  }

  successLogin(){
    this.irPaginaInicial("reportes/#/Sismed");
    //Obtiene las empresas
    //this.WsLoginService.obtenerEmpresasUsuario();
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

  public irPaginaInicial(url) {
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
