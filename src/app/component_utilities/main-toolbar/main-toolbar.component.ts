import { Component, OnInit, Input, SimpleChanges } from '@angular/core';
import ComunicacionesService from '../../services/comunicaciones.service';
import { DftAlertMessageOneBtnComponent } from '../../component_utilities/dft-alert-message-one-btn/dft-alert-message-one-btn.component';
//import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog'; //Angular 14
import { MatDialog } from '@angular/material/dialog'; //Angular 15

import { Router } from "@angular/router";

import { CambiarPasswordComponent } from '../../component_utilities/cambiar-password/cambiar-password.component';
import Constants from '../../lib/Constants';
import Texto from '../../helpers_g/texto';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-main-toolbar',
    templateUrl: './main-toolbar.component.html',
    styleUrls: ['./main-toolbar.component.scss']
})
export class MainToolbarComponent implements OnInit {

    constructor(private comunicacionesService: ComunicacionesService,
        public dialog: MatDialog,
        private router: Router,
        private texto: Texto) {
            this.toolbarClass = 'navbar mat-elevation-z4';
            if (!environment.production) {
                this.toolbarClass = 'navbar mat-elevation-z4 dev-mat-toolbar';
            }
        }

    @Input() loggedIn: boolean;
    @Input() opened_: boolean;
    panelOpenState = false;
    empresaSeleccionada = "";
    direccionEmpresa = "";
    telefonosEmpresa = "";
    centroUtilidadSeleccionado = "";
    bodegaSeleccionada = "";
    parametrizacionUsuario: any = JSON.parse(localStorage.getItem("bodegasFarmacias"))
    empresas = [];
    centrosUtilidad = [];
    bodegas = [];
    toolbarClass: string;
    nombreEmpresa = "Seleccionar Empresa";
    nombreCentroUtilidad = "Centro Utilidad";
    nombreBodega = "Bodega";
    nombreEmpresaFull = ''
    nombreCentroUtilidadFull
    nombreBodegaFull
    //nombreEmpresa:any = ()=> { console.log("Què devuelve esto?",this.empresas.filter(item => { return item.empresa_id == this.empresaSeleccionada })) }

    usuario = "";
    password = "";
    email = "";


    async logout() {
        //muestra el loader
        this.comunicacionesService.showLoader();
        //realiza la petición
        const respuestaLogout = await this.comunicacionesService.logout();
        // const respuestaLogout = await Promise.resolve(logout);
        //oculta el loader
        this.comunicacionesService.hideLoader();
        //renderiza el layout dependiendo de si la respuesta es o no exitosa
        if (!respuestaLogout.error) {
            //logout exitoso, ya el layout se ha manejado desde el servicio
            this.errorLogout(respuestaLogout.payload);
        } else {
            //console.log("logout error, mostrar alerta");
            //logout error
            this.errorLogout(respuestaLogout.payload);
        }
    }

    toggleMenu() {
        this.comunicacionesService.toggleMenu(!(this.opened_))
    }

    errorLogout(mensajeError: any) {
        //update layout in error case
        this.dialog.open(DftAlertMessageOneBtnComponent,
            {
                width: "330px",
                disableClose: true,
                data: {
                    titulo: "Error!!",
                    mensaje: mensajeError,
                    buttons: {
                        cancel: false,
                        confirm: false,
                        info: true
                    }
                }
            }
        );
    }

    seleccionarEmpresa(empresa: any) {
        console.log("la empresa ++++++++++++++++++++++++", empresa);
        //this.comunicacionesService.seleccionarEmpresa();
        //console.log("acaba de seleccionar la empresa")
        //this.comunicacionesService.obtenerCentrosUtilidadEmpresa('FD');

        let usuarioLogueado = JSON.parse(localStorage.getItem("usuario"))
        let usuario_id = usuarioLogueado.rol.usuario_id

        let emp = this.empresas.filter(item => { return item.empresa_id == this.empresaSeleccionada })[0];
        let nombreEmpresa = emp.razon_social;
        this.nombreEmpresaFull = nombreEmpresa;
        this.nombreEmpresa = this.texto.recortarTexto(nombreEmpresa);
        this.direccionEmpresa = emp.direccion;
        this.telefonosEmpresa = emp.telefonos;

        //this.comunicacionesService.obtenerCentrosUtilidadEmpresa(empresa);
        this.comunicacionesService.obtenerCentrosUtilidadUsuarioEmpresa(empresa, usuario_id);

        this.centrosUtilidad = [];
        this.bodegas = [];
        this.centroUtilidadSeleccionado = "";
        this.bodegaSeleccionada = "";

        this.nombreCentroUtilidad = "Centro Utilidad";
        this.nombreBodega = "Bodega";
    }

    seleccionarCentroUtilidad(centro: any) {
        //console.log("la centro +++++++++++++++++++++++++++++",centro)
        let empresaIdPerfil = JSON.parse(localStorage.getItem("usuario") || '{}').rol.empresa_id
        let loginId = JSON.parse(localStorage.getItem("usuario") || '{}').rol.usuario_id

        this.comunicacionesService.obtenerBodegasEmpresaCentroUtilidad(this.empresaSeleccionada, centro, loginId, this.empresaSeleccionada);

        let nombreCentroUtilidad = this.centrosUtilidad.filter(item => { return item.centro_utilidad_id == this.centroUtilidadSeleccionado })[0].descripcion;
        this.nombreCentroUtilidadFull = nombreCentroUtilidad
        this.nombreCentroUtilidad = this.texto.recortarTexto(nombreCentroUtilidad);

        this.bodegas = [];
        this.bodegaSeleccionada = "";

        this.nombreBodega = "Bodega";
    }

    async seleccionarBodega(bodega: any) {
        console.log("la bodega +++++++++++++++++++++++++++++ -----------+", this.bodegas)
        let nombreBodega = this.bodegas.filter(item => { return item.bodega_id == this.bodegaSeleccionada })[0]?.descripcion;
        this.nombreBodegaFull = nombreBodega;
        this.nombreBodega = this.texto.recortarTexto(nombreBodega);
        let usuario_id = JSON.parse(localStorage.getItem("usuario") || '{}').rol?.usuario_id;
        let nombreUsuario = JSON.parse(localStorage.getItem("usuario") || '{}').rol?.nombre;

        console.log('usuario ::::::', JSON.parse(localStorage.getItem("usuario") || '{}').rol);
        console.log('empresa ::::::::::::::::::::::::::::::', this.empresaSeleccionada, JSON.parse(localStorage.getItem('empresas')));

        let data = {
            empresa_id: this.empresaSeleccionada,
            empresa: this.nombreEmpresa,
            empresa_nombre: this.nombreEmpresaFull,
            centro_utilidad_id: this.centroUtilidadSeleccionado,
            centro_utilidad: this.nombreCentroUtilidad,
            direccion: this.direccionEmpresa,
            telefonos: this.telefonosEmpresa,
            centro_utilidad_nombre: this.nombreCentroUtilidadFull,
            bodega_id: this.bodegaSeleccionada,
            bodega: this.nombreBodega,
            bodega_nombre: this.nombreBodegaFull,
            sw_tipo_empresa: JSON.parse(localStorage.getItem('empresas')).find(empresa => empresa.empresa_id == this.empresaSeleccionada).sw_tipo_empresa,
            usuario_id,
            nombreUsuario
        };

        localStorage.setItem('data', JSON.stringify(data));

        let patametrizacion = await this.comunicacionesService.obtenerParametrizacionUsuario(this.empresaSeleccionada, usuario_id);
        if (patametrizacion.error) {
            localStorage.removeItem('data');
            alert('Se ha presentado un error intentelo de nuevo por favor');
        } else {
            localStorage.removeItem('usuario');
            localStorage.setItem('usuario', JSON.stringify(patametrizacion.payload));
        }
        await this.router.navigate(['/home']);
        this.refresh();
    }

















    cambiarPasswordDesdeLogin() {
        console.log("JMmMMMMMMMMMMMMMM****************************** this.usuario es:", this.usuario);
        if (this.usuario != "") {
            //si escribió el número de usuario
            //enviar la contraseña al usuario y abrir el modal para que la envíe
            //(a no ser de que no se le encuentre el correo a ese usuario, en ese caso muestre alerta con error)
            this.enviarClaveTemporal(true)
        } else {
            //mostrar alerta que diga que debe escribir el nombre del usuario para que se envíe el código a su correo
            this.alertaGenerica("Información Faltante...", "Debes escribir tu nombre de usuario para poder enviar a tu correo tu clave temporal");
        }
    }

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
            if (cambiarPassword) {
                this.openDialogCambiarPassword();
            } else {
                this.alertaGenerica("", enviarClaveTemporal.payload);
            }
        } else {
            console.log("respuesta de error ", enviarClaveTemporal);
            this.alertaGenerica("Error!!", enviarClaveTemporal.payload);
        }
    }

    alertaGenerica(titulo: string, mensaje: string) {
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

    /*makeRequest(){
      console.log("DO LOGIN DESDE MAIN TOOL BAR")
      this.comunicacionesService.doLogin();
    }*/

    ngOnChanges(changes: SimpleChanges) {
        console.log("***************SE EJECUTA SIMPLE CHANGES EN TOOLBAR*****************", changes);
        // console.log("******LOGGEDIN.currentValue", changes.loggedIn.currentValue);
        try {
            this.usuario = Constants.getUserRol().username;
            this.email = Constants.getUserRol().email;

        } catch (err) { this.usuario = ""; }


        console.log("a continuación el usuario obtenido desde sesion ******************************", this.usuario);

        if (localStorage.getItem('data') != null) {
            this.nombreEmpresa = Constants.getEmpresa().empresa;
            this.nombreCentroUtilidad = Constants.getEmpresa().centro_utilidad;
            this.nombreBodega = Constants.getEmpresa().bodega;
        }

    }

    refresh(): void {
        window.location.reload();
    }

    ngOnInit(): void {
        // console.log("ngOnInit ------------------------- ", localStorage);

        this.comunicacionesService.opened_.subscribe(opened_ => {
            this.opened_ = opened_;
            console.log("se activa al cambiar opened. LOGGEDIN ES: **************************************", this.loggedIn);
        });


        if (!(localStorage.getItem("data") && JSON.parse(localStorage.getItem("usuario") || '{}').rol?.usuario_id) && (environment.production == false)) {
            this.empresaSeleccionada = '03';
            this.nombreEmpresa = 'DUANA & CIA LTDA';
            this.nombreEmpresaFull = 'DUANA & CIA LTDA';
            this.centroUtilidadSeleccionado = '1 ';
            this.direccionEmpresa = 'CALLE 9B  42 - 115   LA FINCA';
            this.telefonosEmpresa = '5185000';
            this.nombreCentroUtilidad = 'DUANA';
            this.nombreCentroUtilidadFull = 'DUANA';
            this.bodegaSeleccionada = '03';
            this.nombreBodega = 'BODEGA DUANA';
            this.nombreBodegaFull = 'BODEGA DUANA'
            this.bodegas = [
                {
                    "centro_utilidad_id": "1 ",
                    "descripcion": "BODEGA DUANA",
                    "bodega_id": "03",
                    "seleccionado_usuario": "1"
                },
                {
                    "centro_utilidad_id": "1 ",
                    "descripcion": "BOD VTO DUANA",
                    "bodega_id": "04",
                    "seleccionado_usuario": "0"
                },
                {
                    "centro_utilidad_id": "1 ",
                    "descripcion": "BODEGA AJUSTES",
                    "bodega_id": "05",
                    "seleccionado_usuario": "0"
                },
                {
                    "centro_utilidad_id": "1 ",
                    "descripcion": "BOD VTO COSMITET",
                    "bodega_id": "07",
                    "seleccionado_usuario": "0"
                }
            ];
            this.seleccionarBodega(null);
        }




        //this.comunicacionesService.obtenerEmpresasUsuario();
        this.comunicacionesService.loggedIn.subscribe(loggedIn => {
            console.log("************************************** logged In Cambia desde prueeeebaaaa ", loggedIn);
            //console.log("COMPONENTE MAINTOOLBAR loggedIn && this.empresas.length == 0", (loggedIn && this.empresas.length == 0));
            //Se setea el nombre del usuario
            //console.log("antes de continuación el usuario obtenido desde sesion ******************************", this.usuario);
            //this.usuario = Constants.getUserRol().username;
            //console.log("a continuación el usuario obtenido desde sesion ******************************", this.usuario);
            if (localStorage.getItem("empresas")) {
                console.log('entro acaaaaa', JSON.parse(localStorage.getItem("empresas")));
                this.empresas = JSON.parse(localStorage.getItem("empresas"))
            } if (loggedIn && this.empresas.length == 0) {
                console.log("COMPONENTE MAINTOOLBAR  entra en que esta logueado y empresas.length == 0")
                this.comunicacionesService.obtenerEmpresasUsuario();
            }
            if (loggedIn == false && this.empresas.length > 0) {
                console.log("COMPONENTE MAINTOOLBAR  entra en el else, no logueado")
                this.empresaSeleccionada = "";
                this.centroUtilidadSeleccionado = "";
                this.bodegaSeleccionada = "";
                this.empresas = [];
                this.centrosUtilidad = [];
                this.bodegas = [];
            }
        })

        //definir en servicio, empresaSeleccionada, centroseleccionado, bodega.... y adiciionar observers

        this.comunicacionesService.empresas.subscribe(empresas => {
            console.log('pues yo no se', empresas);
            //console.log("aca entra al listener de empresssaaaasss******************")
            if (empresas.length)
                this.empresas = empresas;
            //console.log("acaba de detonarse el observer de obtener empresas ********************************************");
            //console.log("este es this.empresas = ", this.empresas);
            //en cuanto obtiene empresas, debe buscar los centros de utilidad
            /*this.centroUtilidadSeleccionado = "";
            this.centrosUtilidad = [];
            console.log("el centroUtilidadSeleccionado es: ", this.centroUtilidadSeleccionado)
            this.bodegaSeleccionada = "";
            console.log("la bodega seleccionada es: ", this.bodegaSeleccionada)
            this.bodegas = [];*/
            //this.comunicacionesService.obtenerCentrosUtilidadEmpresa('FD');
            //console.log("hace peticion de los centros");
        });

        this.comunicacionesService.centrosUtilidad.subscribe(centrosUtilidad => {
            this.centrosUtilidad = centrosUtilidad;
            //console.log("resultado de los centros de utilidad *****************************************************: ", centrosUtilidad);
            //en cuanto obtiene centros de utilidad, debe buscar bodegas
            //this.comunicacionesService.obtenerBodegasEmpresaCentroUtilidad('FD', '37');
            //console.log("hace peticion de las bodegas");
            /*this.bodegaSeleccionada = "";
            this.bodegas = [];*/
        });

        this.comunicacionesService.bodegas.subscribe(bodegas => {
            //console.log("acaban de actualizarse las bodegas *************************************************************************", bodegas)
            this.bodegas = bodegas;
            //console.log("resultado de las bodegas : ", bodegas);
        })

        /*this.comunicacionesService.empresaSeleccionada.subscribe(empresaSeleccionada => {
          console.log("cabiando la empresa seleccionada desde listener: ****************", empresaSeleccionada);
          //this.empresaSeleccionada = empresaSeleccionada;
        })*/

        /*this.comunicacionesService.centroUtilidadSeleccionado.subscribe(centroUtilidadSeleccionado => {
          console.log("cambiando centros desde listener ********************************", centroUtilidadSeleccionado);
          //this.centroUtilidadSeleccionado = centroUtilidadSeleccionado;
        })*/

        /*this.comunicacionesService.bodegaSeleccionada.subscribe(bodegaSeleccionada => {
          console.log("cambiar bodega desde listener **********************************", bodegaSeleccionada);
          //this.bodegaSeleccionada = bodegaSeleccionada;
        })*/

    }

}
