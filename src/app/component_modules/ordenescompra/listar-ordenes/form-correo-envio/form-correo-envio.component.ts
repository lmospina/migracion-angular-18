import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';
import {ErrorStateMatcher} from '@angular/material/core';
import { FormControl, FormGroupDirective, NgForm, Validators } from '@angular/forms';
import { ListarOrdenesComponent } from '../listar-ordenes.component'
import { OrdenesCompraService } from '../../../../services/ordenescompra/ordenesCompra.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { formatDate } from '@angular/common';
import Ramdom from '../../../../helpers_g/random';
import { environment } from '../../../../../environments/environment';

export class MyErrorStateMatcher implements ErrorStateMatcher {
    isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
      const isSubmitted = form && form.submitted;
      return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
    }
  }

  /** @title Input with a custom ErrorStateMatcher */
  @Component({
    selector: 'app-form-correo-envio',
    templateUrl: './form-correo-envio.component.html',
    styleUrls: ['./form-correo-envio.component.scss']
})
export class FormCorreoEnvio implements OnInit{

  emailFormControl = new FormControl('', [Validators.required, Validators.email]);
  matcher = new MyErrorStateMatcher();
  numeroOrden: any = '';
  nombreProveedor: any = '';
  mensaje: any = '';
  disableButton: boolean = true;
  asunto: any
  ordenCompraData: any
  listadoDetalleOrdenCompra: any
  nombrePDf: any = null
  ruta_archivo: any = null

  constructor(public dialogRef: MatDialogRef<ListarOrdenesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    private OrdenesCompraService:OrdenesCompraService,
    private _snackBar: SnackBarService,
    private ramdom: Ramdom,)  {}

  async ngOnInit(){
    this.numeroOrden = this.data.numero_orden;
    this.nombreProveedor = this.data.nombre_proveedor;
    this.mensaje = 'Orden de Compra No-'+this.numeroOrden+'. \nPara el Proveedor '+this.nombreProveedor;
    this.asunto = 'Orden de Compra de DUANA Y CIA LTDA - COSMITET LTDA No-'+this.numeroOrden
  }

  // validarDatos(){
  //   // this.disableButton = (this.cantidad !== null && this.cantidadPresentacion !== null  && this.valorPresentacion !== null) ? false : true;
  // }

  obtenerAsunto($event){
    this.asunto = $event
  }

  obtenerMensaje($event){
    this.mensaje = $event
  }

  disable($event){
    if ($event == 'VALID') {
      this.disableButton = false;
    }else{
      this.disableButton = true;
    }
  }

  //Cierra ventana sin hacer ningun cambio
  cancelClick(): void {
    this.dialogRef.close();
  }

  //Cierra ventana y envia los datos ajustados
  async aceptClick() {
    await this.listarDetalleOrdenCompra()
    this.dialogRef.close();
  }

  async enviarCorreo(){

    this.ruta_archivo = './src/assets/documents_generated/generals/'

    let data = {
      to: this.emailFormControl.value,
      ruta_archivo: this.ruta_archivo+this.nombrePDf+'.pdf',
      nombre_archivo: 'OrdenCompraNo-'+this.numeroOrden+'.pdf',
      subject: this.asunto,
      mensaje: this.mensaje,
      emailContestar: ''
    }

    const enviarCorreo = await this.OrdenesCompraService.enviarCorreo(data)
    if(this._snackBar.valError(enviarCorreo)) return;

    if (enviarCorreo.error == false) {
      this._snackBar.open('Correo enviado correctamente ', 's')
    }

  }

  /*
   * Obtiene la informacion de detalle de productos por orden de compra
   */
  async listarDetalleOrdenCompra() {

    let obj = {
      numeroOrden: this.numeroOrden,
      empresaId: JSON.parse(localStorage.getItem("data") || '{}').empresa_id
    }

    let obj2 = {
      numeroOrden: this.numeroOrden
    };

    const listarOrdenCompra = await this.OrdenesCompraService.listarOrdenCompra(obj);

    if (listarOrdenCompra.error) {
      console.log("entro por error");
    }else{
      this.ordenCompraData = listarOrdenCompra.payload[0];
      const dataListDetalleOrdenCompra = await this.OrdenesCompraService.obtenerDetalleOrdenCompra(obj2);
      this.listadoDetalleOrdenCompra = this.OrdenesCompraService.listaDetalleOrdenCompra(dataListDetalleOrdenCompra);
      let unidadNegocio = listarOrdenCompra.payload[0].codigo_unidad_negocio
      let imgUnidadNegocio: any

      if (unidadNegocio == 4 || unidadNegocio == 5) {
        imgUnidadNegocio = await this.getBase64ImageFromURL('../../../../assets/img/OrdenesCompra/unidadNegocio4.png');
      } if (unidadNegocio == 0) {
        imgUnidadNegocio = await this.getBase64ImageFromURL('../../../../assets/img/OrdenesCompra/unidadNegocio0.png');
      } if (unidadNegocio != 0 && unidadNegocio != 4 && unidadNegocio != 5) {
        imgUnidadNegocio = await this.getBase64ImageFromURL('../../../../assets/img/OrdenesCompra/white.png')
      }

      const urlPdf = './app_modules/PedidosFarmacias/reports/pedido.html';
      this.nombrePDf = this.ramdom.string(10)+"_"+formatDate(new Date(), 'dd-MM-yyyy', 'en');
      // this.nombrePDf = 'OrdenCompraNo-'+this.numeroOrden
      const helpers_class = '';

      const datos = {
        style: "N/A",
        orden_compra: this.ordenCompraData,
        lista_productos: this.listadoDetalleOrdenCompra,
        fecha_actual: formatDate(new Date(), 'dd/MM/yyyy HH:mm:ss', 'en'),
        usuario_imprime: JSON.parse(localStorage.getItem("usuario") || '{}').rol.nombre.toString(),
        serverUrl: environment.baseUrlApi,
        imagen: imgUnidadNegocio
      }

      const options = {
        name: this.nombrePDf,
        htmlUrl: "./src/app/component_modules/ordenescompra/listar-ordenes/reportes/orden_compra.html",
        makeHtml: true,
        data: datos,
        helpers: helpers_class,
        margin: "100px",
        footer: {
          contents: {
            default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
          }
        }
      }
      this.generarPdf(options)
    }
  }

  async generarPdf(obj){
    const generarPdf = await this.OrdenesCompraService.generarPdf(obj);
    if(this._snackBar.valError(generarPdf)) return;

    setTimeout(async () => {
      await this.enviarCorreo()
      }, 2000)

  }

  /*
   * Convierte las imagenes en base64
   */
  getBase64ImageFromURL(url) {
    return new Promise((resolve, reject) => {
      let img = new Image();
      img.setAttribute("crossOrigin", "anonymous");
      img.onload = () => {
        let canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        let ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        let dataURL = canvas.toDataURL("image/png");
        resolve(dataURL);
      };
      img.onerror = error => {
        reject(error);
      };
      img.src = url;
    });
  }

}
