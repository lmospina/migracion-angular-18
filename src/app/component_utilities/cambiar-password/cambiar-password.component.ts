import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';  //Angular 15
//import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';
//import { DialogData } from './DialogDataInterface';
import { Router } from '@angular/router';
import  ComunicacionesService  from '../../services/comunicaciones.service';
import { DftAlertMessageOneBtnComponent } from '../../component_utilities/dft-alert-message-one-btn/dft-alert-message-one-btn.component';

@Component({
  selector: 'app-cambiar-password',
  templateUrl: './cambiar-password.component.html',
  styleUrls: ['./cambiar-password.component.scss']
})
export class CambiarPasswordComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<CambiarPasswordComponent>,
    private router: Router,
    private comunicacionesService: ComunicacionesService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog) {}

  codigoVerificacion: any;
  nuevaPassword: any;
  confirmarNuevaPassword: any;
  mensajeCodigoVerificacion: string = "Ingrese el código de verificación enviado a su correo.";
  mensajeActualizarPassword: string = "Actualice su contraseña antes de ingresar";
  //1 = vista de ingresar código verificación || 2 = vista cambio de contraseña
  vistaActual: number = 1;
  textoAccion: string = "Siguiente";
  username:string = "";
  password: string = "";

  /*irAlDashboard(){
    this.dialogRef.close();
    this.router.navigate(['home/#/Dashboard']);
    //console.log("redirected!!!");
    //this.dialogRef.close();
  }

  cambiarDeUsuario(){
    this.dialogRef.close();
    this.WsLoginService.logoutExitoso();
    //console.log("logout done!!!");
  }*/

  async manejadorAccionButton(){
    //Define el aspecto del botón
    console.log("texto del textfield = ",this.codigoVerificacion);
    //if(this.vistaActual == 1){ this.vistaActual = 2 };
    //this.textoAccion = (this.vistaActual == 1) ? "Siguiente" : "Aceptar";
    //Define el método que el botón va a ejecutar
    if(this.vistaActual == 1){
      const verificarClaveTemporalRequest = await this.verificarClaveTemporal();
      //Debe validar que la clave temporal sea la que  se envío al correo
      console.log("esta es la variable verificarClaveTemporalRequest ***************", verificarClaveTemporalRequest);
      if(!verificarClaveTemporalRequest.error){
        //validó exitosamente la clave temporal
        //Muestra la vista 2 y/o define el aspecto del botón
        console.log("verificación exitosa de la clave temporal");
        this.vistaActual = 2
      }else{
        //clave no encontrada
        console.log("clave no encontrada");
        this.alertaGenerica("Error", "La clave temporal no corresponde con la enviada a su correo");
      }
    }else{
      //Debe cambiar la contraseña
      const cambiarPasswordRequest = await this.cambiarPassword();
      if(!cambiarPasswordRequest.error){
        this.alertaGenerica("Éxito!", cambiarPasswordRequest.payload);
        this.cancelar();
      }else{
        console.log("cambiar password desde donde lo usaré",cambiarPasswordRequest);
        //no pudo cambiar la contraseña
        //this.alertaGenerica("Error!", cambiarPasswordRequest.payload );
      }

      console.log("cambia la contraseña")
    }
    this.textoAccion = (this.vistaActual == 1) ? "Siguiente" : "Aceptar";
  }

  cancelar(){
    this.dialogRef.close();
  }

  cambiarPasswordHandler(){
    //muestra modal con username para enviar codigo de verificacion, luego de eso le permite insertar el codigo
    //debe haber una variable en este componente que guarde el usuario, para que si le doy renviar codigo, lo tome de ahi
    //cada que se abra el modal, el usuario es diferente
    //otra opcion es que sea como el de enviar cdigo, que debo haber escrito el nombre de usuario
    //esooo, si no lo he escrito, me muestra una alerta que dice que debo poner el nombre de usuario
    //y si ya està, entonces este componente debe recibir el input con nombre de usuario del compnente padre
    //por si le da reenviar codigo, entonces ya se tenga aca a donde es que debe enviarse
  }


  async enviarClaveTemporal() {
    //genera una contraseña temporal de acceso y la envía al usuario a su correo electronico
    //muestra el loader
    this.comunicacionesService.showLoader();
    //realiza la petición
    const enviarClaveTemporal = await this.comunicacionesService.enviarClaveTemporal(this.username);
     //oculta el loader
    this.comunicacionesService.hideLoader();

    //renderiza el layout dependiendo de si la respuesta es o no exitosa
    if (!enviarClaveTemporal.error) {
      console.log("RESPUESTA DE CLAVE TEMP DESDE CAMBIAR PASSWORD ", enviarClaveTemporal.payload);
      console.log(enviarClaveTemporal);
    } else {
      console.log("respuesta de error enviarClaveTemporal de CAMBIAR PASSWORD", enviarClaveTemporal);
      this.alertaGenerica("Error!!", enviarClaveTemporal.payload);
    }
  }

  /*async enviarClaveTemporal(cambiarPassword: boolean = false) {
    console.log("entró en enviarClaveTemporal");
    //genera una contraseña temporal de acceso y la envía al usuario a su correo electronico
    //muestra el loader
    this.WsLoginService.showLoader();
    //realiza la petición
    const enviarClaveTemporal = {error:true, payload:"esto es una prueba"}//await this.WsLoginService.enviarClaveTemporal(this.usuario);
     //oculta el loader
    this.WsLoginService.hideLoader();

    //renderiza el layout dependiendo de si la respuesta es o no exitosa
    if (!enviarClaveTemporal.error) {
      console.log("RESPUESTA DE LOGIN ", enviarClaveTemporal.payload);
      if(cambiarPassword){
        //this.openDialogCambiarPassword()
      }else{
        //this.alertaGenerica("",enviarClaveTemporal.payload);
      }
    } else {
      console.log("respuesta de error ", enviarClaveTemporal);
      //this.alertaGenerica("Error!!", enviarClaveTemporal.payload);
    }
  }*/

  async verificarClaveTemporal(){
    const obj = {
      username:this.username,
      clave_temporal:this.codigoVerificacion
    }
    //muestra el loader
    this.comunicacionesService.showLoader();
    const verificarClaveTemporalRequest = await this.comunicacionesService.verificarClaveTemporal(obj);
    //oculta el loader
   this.comunicacionesService.hideLoader();
   console.log("acaba de terminar la petición y su resultado es: ",verificarClaveTemporalRequest);
   return verificarClaveTemporalRequest;
  }

  alertaGenerica(titulo:string, mensaje: string){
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

  async cambiarPassword(){
    const obj = {
      username:this.username,
      passNueva:this.nuevaPassword,
      confirmarPassNueva:this.confirmarNuevaPassword
    }

    const validarNuevaPassword = this.comunicacionesService.validarPasswordString(obj);
    console.log("VALIDACIÓN NUEVA CONTRASEÑA FRONTEND ************",validarNuevaPassword);

    //leer propiedad valido (es boolean) y leer mensaje (string)
    if(validarNuevaPassword.valido){
      //La contraseña nueva es válida, se procede ha usar el api para cambiarla

      //muestra el loader
      console.log("Objeto enviado para cambiar la contraseña ***********************",obj);
      this.comunicacionesService.showLoader();
      const cambiarPasswordRequest = await this.comunicacionesService.cambiarPassword(obj);
      //oculta el loader
      this.comunicacionesService.hideLoader();
      console.log("acaba de terminar la petición y su resultado es: ",cambiarPasswordRequest);
      return cambiarPasswordRequest;

    }else{
      //La contraseña no tiene el formato adecuado, se muestra alerta con las correcciones necesarias a dicho formato
      this.alertaGenerica("Error",validarNuevaPassword.mensaje);
      return {error:true, payload:validarNuevaPassword.mensaje}
    }

  }





  ngOnInit(): void {
    this.username = this.data.username;
    this.password = this.data.password;
    console.log("ONINIT DE CAMBIAR PASSWORD: ",this.username,this.password);
  }

}
