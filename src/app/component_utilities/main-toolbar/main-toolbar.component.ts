import { Component, OnInit, Input } from '@angular/core';
import { WsLoginService } from '../../services/user/ws-login.service';
import { DftAlertMessageOneBtnComponent } from '../../component_utilities/dft-alert-message-one-btn/dft-alert-message-one-btn.component';
import {MatDialog} from '@angular/material/dialog';

@Component({
  selector: 'app-main-toolbar',
  templateUrl: './main-toolbar.component.html',
  styleUrls: ['./main-toolbar.component.scss']
})
export class MainToolbarComponent implements OnInit {

  constructor(private WsLoginService:WsLoginService, public dialog: MatDialog) { }

  @Input() loggedIn: boolean;
  @Input() opened_:  boolean;
  panelOpenState = false;
  empresaSeleccionada = "";
  centroUtilidadSeleccionado = "";
  bodegaSeleccionada = "";
  empresas = [];
  centrosUtilidad = [];
  bodegas = [];


  async logout(){
    //muestra el loader
    this.WsLoginService.showLoader();
    //realiza la petición
    const logout = await this.WsLoginService.logout();
    const respuestaLogout = await Promise.resolve(logout);
    //oculta el loader
    this.WsLoginService.hideLoader();
    //renderiza el layout dependiendo de si la respuesta es o no exitosa
    if(!respuestaLogout.error){
      //logout exitoso, ya el layout se ha manejado desde el servicio
      this.errorLogout(respuestaLogout.payload);
    }else{
      console.log("logout error, mostrar alerta");
      //logout error
      this.errorLogout(respuestaLogout.payload);
    }
  }

  toggleMenu(){
    this.WsLoginService.toggleMenu(!(this.opened_))
  }

  errorLogout(mensajeError : any){
    //update layout in error case
    this.dialog.open(DftAlertMessageOneBtnComponent, 
      {
        width: "330px",
        disableClose: true,
        data: {
          titulo: "Error!!",
          mensaje: mensajeError
        }
      }
    );
  }

  /*makeRequest(){
    console.log("DO LOGIN DESDE MAIN TOOL BAR")
    this.WsLoginService.doLogin();
  }*/

  ngOnInit(): void {

    this.WsLoginService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
    });

    this.WsLoginService.obtenerEmpresasUsuario();

    this.WsLoginService.empresas.subscribe(empresas => {
      this.empresas = empresas;
      console.log("acaba de detonarse el observer de obtener empresas --------------");
      console.log("este es this.empresas = ", this.empresas);
    });

    this.WsLoginService.obtenerCentrosUtilidadEmpresa();

    this.WsLoginService.centrosUtilidad.subscribe(centrosUtilidad => {
      this.centrosUtilidad = centrosUtilidad;
      console.log("resultado de los centros de utilidad : ", centrosUtilidad);
    });

    this.WsLoginService.obtenerBodegasEmpresaCentroUtilidad();

    this.WsLoginService.bodegas.subscribe(bodegas => {
      this.bodegas = bodegas;
      console.log("resultado de las bodegas : ", bodegas);
    })

  }

}
