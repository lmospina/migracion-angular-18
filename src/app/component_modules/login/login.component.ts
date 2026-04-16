import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import  ComunicacionesService  from '../../services/comunicaciones.service';
import { Router } from "@angular/router";
import { DftAlertMessageOneBtnComponent } from '../../component_utilities/dft-alert-message-one-btn/dft-alert-message-one-btn.component';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
//import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef } from '@angular/material/legacy-dialog';
import ApiRoutes from '../../lib/API_routes';
import Tabla from 'src/app/helpers_g/tabla';
import { CambiarPasswordComponent } from '../../component_utilities/cambiar-password/cambiar-password.component';
import { environment } from 'src/environments/environment';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  constructor(private comunicacionesService: ComunicacionesService, private router: Router, public dialog: MatDialog,
    private _snackBar: SnackBarService,) { }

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
    // console.log('login :::::::::::::', respuestaLogin);
    // const respuestaLogin = await Promise.resolve(login);
    //oculta el loader
    // console.log("No entro", this.usuario);
    this.comunicacionesService.hideLoader(); // volver activar

    // renderiza el layout dependiendo de si la respuesta es o no exitosa
    if (!respuestaLogin.error) {
      console.log("RESPUESTA DE LOGIN ", respuestaLogin.payload);
      this.comunicacionesService.loginExitoso(respuestaLogin);
      this.successLogin()
    } else {
      // this.errorLogin(respuestaLogin.msg  || respuestaLogin.payload);
      this.errorLogin(respuestaLogin);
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

  // errorLogin(mensajeError: any) {
  errorLogin(data: any) {
    // update layout in error case
    console.log("errorLogin ------------------------ ", data);

    if (data.status != 409) {
      this.dialog.open(DftAlertMessageOneBtnComponent,
        {
          /*width: "330px",
          height: "400px",*/
          disableClose: true,
          data: {
            titulo: "Error!!",
            mensaje: data.msg || 'Se ha generado un error al iniciar sesión',
            buttons: {
              cancel: false,
              confirm: false,
              info: true
            }
          }
        }
      );

    }else{
      const dialogRef = this.dialog.open(dialogSesionActiva, {
        data: data,
        maxWidth: '24vw',
        width: '100%',
        // maxHeight: '55vh',
        // height: '100%',
        disableClose: true,
      });

      dialogRef.afterClosed().subscribe(async result => {
        console.log("que llega en result ------------------- ", result);
        if (result) {
          this.comunicacionesService.showLoader()
          // let result = await this.comunicacionesService.post('cerrarSesiones', data.payload.conexiones);
          let result = await this.comunicacionesService.postRequest(ApiRoutes.authentication.cerrarSesiones, data.payload.conexiones);
          this.comunicacionesService.hideLoader()
          if (this._snackBar.valError(result)) return;
          this._snackBar.open(`Se eliminaron las otras sesiones`);
          await this.doLogin()
        }
      })

    }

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


@Component({
  selector: 'app-sesion-activa',
  templateUrl: './sesionActiva/sesion-activa.component.html',
  styleUrls: ['./login.component.scss']
})
export class dialogSesionActiva implements OnInit, AfterViewInit {

  columnas:any = {...this.tabla.columnas}
  opened_: any;
  listaConexiones:any = []
  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;

  constructor(
    public dialogRef: MatDialogRef<LoginComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public tabla: Tabla,
    private _snackBar: SnackBarService,
    public dialog: MatDialog,
    private comunicacionesService: ComunicacionesService
  ) {}

  ngOnInit(): void {
    console.log("llega la data al dialog -------------------------- ",this.data);
    this.listaConexiones = this.data.payload.conexiones
    this.subscribeOpenedMenu()
    this.inicializarTabla()
    this.tabla.resizeTable(300)
  }

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    new ResizeObserver((entries) => {
        this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
    }).observe(item);
  }

  subscribeOpenedMenu(){
    this.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_
      this.tabla.resizeTable(600)
    })
  }

  inicializarTabla() {
      let width = 150;
      let columns:any = [
          { name: 'Dispositivo', prop: 'device', porcent: 50 },
          { name: 'Fecha', prop: 'fecha_registro', porcent: 50 },
      ];
      this.columnas.cols = columns
  }
}
