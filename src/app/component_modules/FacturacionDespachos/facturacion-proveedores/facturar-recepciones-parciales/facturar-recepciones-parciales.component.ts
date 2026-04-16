import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { DialogXmlUploadComponent } from 'src/app/component_utilities/dialog-xml-upload/dialog-xml-upload.component';
import { FacturacionProveedoresService } from 'src/app/services/FacturacionDespachos/facturacion-proveedores/facturacion-proveedores.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { RecepcionesParcialesFactProveedoresComponent } from '../recepciones-parciales-fact-proveedores/recepciones-parciales-fact-proveedores.component';

@Component({
  selector: 'app-facturar-recepciones-parciales',
  templateUrl: './facturar-recepciones-parciales.component.html',
  styleUrls: ['./facturar-recepciones-parciales.component.scss']
})
export class FacturarRecepcionesParcialesComponent implements OnInit {

  numeroFactura: string = '';
  totalDescuento: number = 0;

  fechaFactura: string = '';
  fechaRadicacion: string = '';
  fechaVencimiento: string = '';

  totalFactura: number = 5;
  descripcionFija: string = '';
  observacion: string = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private service: FacturacionProveedoresService,
        public dialog: MatDialog,
        private _snackBar: SnackBarService,
    private dialogRef: MatDialogRef<RecepcionesParcialesFactProveedoresComponent>,
  ) { }



  /**
  * asigna valor a las valirables
  * @param model nombre de la variable
  * @param event valor que se quiere asignar
  */
  asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    this[model] = event;
  }

  onClose() {
    this.dialogRef.close();
  }

  async recepcionesSeleccionadas()
  {
    this.service.comunicacionesService.showLoader();

    this.totalFactura = 0;
    this.descripcionFija = "";

    for (const pedido of this.data.pedidosSeleccionados) {
      var detallePedido = await this.detalleRecepcionParcial(pedido);

      this.totalFactura += parseFloat(detallePedido['total']);
      this.descripcionFija += "- "+pedido.observacion +"\n";
    }

    console.log(" totalFactura 2 >>>> ", this.totalFactura);

    this.service.comunicacionesService.hideLoader();
  }


  async detalleRecepcionParcial(data)
  {
    var obj = {
      recepcion_parcial_id: data.recepcion_parcial_id,
      porcentajeCree: data.porcentaje_cree,
      porcentajeRtf: data.porcentaje_rtf,
      porcentajeIca: data.porcentaje_ica,
      porcentajeReteiva: data.porcentaje_reteiva,
    }

    console.log("consullta en detalleRecepcionParcial >>>> ", obj);


    let detalle_recepcion_parcial = await this.service.get('detalleRecepcionParcial', obj);
    console.log("detalle_recepcion_parcial >>>> ", detalle_recepcion_parcial);
    if (this._snackBar.valError(detalle_recepcion_parcial)) {this.onClose(); return;}

    var totales=detalle_recepcion_parcial.payload['impuestos'][0];
    return totales;
  }

  async openUploadFile(){
    let columnas = ['codigo', 'cantidad'];
    const dialogRef = this.dialog.open(DialogXmlUploadComponent, {
        data: {ctrl: this, metodo: this.cargarPlanoProductos, columnas, title: 'Cargar XML de factura electronica'} , disableClose: true
    });

    dialogRef.afterClosed().subscribe(async result => {
        // console.log('result *******************************', result);
        // if(result?.response?.invalidos?.length){
        //     const dialogRef = this.dialog.open(ErroresArchivoPlanoFarmacias, {
        //         data: {invalidos: result.response.invalidos}
        //     });
        //     dialogRef.afterClosed().subscribe(async result => {});
        // }

        // if(result?.response?.validos){
        //     this.pedido.esTemporal = true;
        //     this._snackBar.open(`Se cargaron ${result.response.validos} pruebas satisfactoriamente`);
        //     let detalle = await this.consultarDetallePedidoTemporal();
        //     this.pedido.productos = detalle;
        //     this.inicializarTabla();
        // }
    });
  }

  async cargarPlanoProductos()
  {
    console.log("pruebassss");

  }

  async facturar()
  {
    this.service.comunicacionesService.showLoader();
    console.log("typeof fechaFactura >>> ",this.fechaFactura, " -> ",     typeof this.fechaFactura);
    console.log("typeof fechaRadicacion >>> ",this.fechaRadicacion, " -> ",     typeof this.fechaRadicacion);
    console.log("typeof fechaVencimiento >>> ",this.fechaVencimiento, " -> ",     typeof this.fechaVencimiento);

    const fechaFactura = new Date(this.fechaFactura);
    const fechaRadicacion = new Date(this.fechaRadicacion);
    const fechaVencimiento = new Date(this.fechaVencimiento);

    if (fechaFactura > fechaRadicacion) {this._snackBar.open("La Fecha de Radicacion no puede ser menor a la Fecha Factura.", 'w'); return;}
    if (fechaFactura > fechaVencimiento) {this._snackBar.open("La Fecha de Vencimiento no puede ser menor a la Fecha Factura.", 'w'); return;}
    if (this.totalDescuento < 0) {this._snackBar.open("No es posible valores negativos en el Descuento.", 'w'); return;}
    if (this.totalFactura < 0) {this._snackBar.open("El valor de la factura minimo debe ser 0.", 'w'); return;}
    if (this.totalDescuento > this.totalFactura) {this._snackBar.open("El Descuento no debe superar el valor de la Factura.", 'w'); return;}
    if (this.observacion.length < 6) {this._snackBar.open("La Observacion debe contener mas de 6 caracteres", 'w'); return;}

    var obj = {
      recepciones: this.data.pedidosSeleccionados,
      fechaFactura: this.fechaFactura,
      fechaRadicacion: this.fechaRadicacion,
      fechaVencimiento: this.fechaVencimiento,
      totalFactura: this.totalFactura,
      numeroFactura: this.numeroFactura,
      totalDescuento: this.totalDescuento,
      descripcionFactura: this.observacion,
      descripcionFija: this.descripcionFija,
    }

    // console.log("veamos el obj >>>>>>>>>> ", obj);


    let ingresar_factura = await this.service.post('ingresar_factura', obj);
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(ingresar_factura)) { return;}

    let namePdf = '../../../../assets/documents_generated/generals/'+ingresar_factura.payload.namePdf

    setTimeout(() => {
        this._snackBar.open("SE CREO LA FACTURACION CORRECTAMENTE...")
    }, 2000);

    setTimeout(() => {
        var response_html = namePdf.replace('.pdf', '.pdf')
        window.open(response_html, '_blank')
        this.onClose();
    }, 4000);

  }

  ngOnInit(): void {
    console.log("data en facturar-recepciones-parciales>>>>>> ", this.data );
    this.recepcionesSeleccionadas();
  }

}
