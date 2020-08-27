import { Component, OnInit, Inject } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
//import { DialogData } from './DialogDataInterface';
import { Router } from '@angular/router';
import { WsLoginService } from "../../services/user/ws-login.service";

@Component({
  selector: 'app-cambiar-password',
  templateUrl: './cambiar-password.component.html',
  styleUrls: ['./cambiar-password.component.scss']
})
export class CambiarPasswordComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<CambiarPasswordComponent>,
    private router: Router,
    private WsLoginService: WsLoginService,
    @Inject(MAT_DIALOG_DATA) public data: any) {}

  codigoVerificacion: any;
  nuevaPassword: any;
  confirmarNuevaPassword: any;
  mensajeCodigoVerificacion: string = "Ingrese el código de verificación enviado a su correo.";
  mensajeActualizarPassword: string = "Actualice su contraseña antes de ingresar";
  //1 = vista de ingresar código verificación || 2 = vista cambio de contraseña
  vistaActual: number = 1;
  textoAccion: string = "Siguiente"; 

  irAlDashboard(){
    this.dialogRef.close();
    this.router.navigate(['home/#/Dashboard']);
    //console.log("redirected!!!");
    //this.dialogRef.close();
  }

  cambiarDeUsuario(){
    this.dialogRef.close();
    this.WsLoginService.logoutExitoso();
    //console.log("logout done!!!");
  }

  manejadorAccionButton(){
    if(this.vistaActual == 1){ this.vistaActual = 2 };
    this.textoAccion = (this.vistaActual == 1) ? "Siguiente" : "Aceptar";
  }

  cancelar(){
    this.dialogRef.close();
  }

  ngOnInit(): void {
    
  }

}
