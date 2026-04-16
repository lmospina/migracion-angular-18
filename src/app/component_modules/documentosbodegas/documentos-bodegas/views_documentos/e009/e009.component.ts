import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { E009Service } from 'src/app/services/bodegas/E009/e009.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from 'src/app/helpers_g/tabla';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import { ListarProductosDocumentosComponent } from '../listar-productos-documentos/listar-productos-documentos.component';

@Component({
  selector: 'app-e009',
  templateUrl: './e009.component.html',
  styleUrls: ['./e009.component.scss']
})
export class E009Component implements OnInit {

  data = null;
  doc_tmp_id: string = "";
  observacion:string ='';

  listaBodegas:any = [];
  bodega:any = [];
  listado_productos:any = [];
  tipoProducto: string = "";

  colums: any = { ...this.tabla.columnas };
  config  = {ctrl: this};

  constructor(
    private router: Router,
    private  service: E009Service,
    private _snackBar: SnackBarService,
    public tabla: Tabla,
    public dialog: MatDialog,

  ) {
    this.data = this.router.getCurrentNavigation().extras.state;
  }

  async listarBodegas() {

    let lista_bodegas = await this.service.get('listarBodegas', {});

    if (this._snackBar.valError(lista_bodegas)) return;
    this.listaBodegas=lista_bodegas.payload

  }

  async consultarDetalleDevolucion()
  {
    let detalle_devolucion = await this.service.get('consultarDetalleDevolucion', {doc_tmp_id: this.doc_tmp_id});

    if (this._snackBar.valError(detalle_devolucion)) return;
    this.listado_productos=detalle_devolucion.payload;
    this.tipoProducto=(this.listado_productos.length>0)?this.listado_productos[0].tipo_producto_id:this.listado_productos;
    this.inicializarTabla()
  }

  async listarBodegaId()
  {
    let listar_bodega_id = await this.service.get('listarBodegaId', {bodega: this.data.empresa_destino});
    if (this._snackBar.valError(listar_bodega_id)) return;
    this.listaBodegas=listar_bodega_id.payload;
    this.bodega=this.listaBodegas[0];
  }

  async btn_seleccionar_productos()
  {
    this.data['tipo_doc']='E009';
    this.data['tipoProducto']=this.tipoProducto;
    this.data['doc_tmp_id'] = this.doc_tmp_id;
    const dialogRef = this.dialog.open(ListarProductosDocumentosComponent, {
      maxWidth: 'none !important',
      maxHeight: '95vh',
      width: '90%',
      disableClose: true,
      data: this.data,
    });
    dialogRef.afterClosed().subscribe(async result => {

      if (result != null && result != undefined) {
        this.tipoProducto = "";
        this.tipoProducto = result;
      }
      if (this.doc_tmp_id != null && this.doc_tmp_id !="" ) {
        this.consultarDetalleDevolucion();
      }

    })
  }

  async newDocTemporal()
  {
    var obj ={
      abreviatura:this.data.prefijo,
      bodegas_doc_id:this.data.bodegas_doc_id,
      bodega_seleccionada:this.bodega.bodega,
      observacion: this.observacion
    }

    let newDocTemporal = await this.service.post('newDocTemporal', obj);
    if (this._snackBar.valError(newDocTemporal)) return;
    this.doc_tmp_id = newDocTemporal.payload;
  }

  async eliminarItem(item) {
    var obj = {
      item_id: item.item_id,
      doc_tmp_id: this.doc_tmp_id
    };
    let eliminarItem = await this.service.post('eliminarItem', obj, 'bodegas');
    if (this._snackBar.valError(eliminarItem)) return;
    this.consultarDetalleDevolucion();
  }

  async crearDocumento()
  {
    var obj = {
      docTmpId: this.doc_tmp_id,
      bodega_seleccionada: this.bodega.bodega,
      productos: this.listado_productos,
    }

    let docCreado = await this.service.post('crearDocumento', obj);
    if (this._snackBar.valError(docCreado)) return;
    var response_html = docCreado.payload.namePdf.replace('.pdf', '.html')
      let namePdf = '../../../../assets/documents_generated/generals/'+response_html
      window.open(namePdf, '_blank')
    this.router.navigate(['/documentosbodegas/DocumentosBodegas']);

  }

  async eliminarGetDocTemporal()
  {
    var obj = {
      doc_tmp_id: this.doc_tmp_id
    }
    let eliminar_documento = await this.service.post('eliminarGetDocTemporal', obj, 'bodegas');
    if (this._snackBar.valError(eliminar_documento)) return;
    this.router.navigate(['/documentosbodegas/DocumentosBodegas']);

  }


  /**
* Metodo encargado se modificar las variables del componente
* @param model nombre de la variable
* @param event valor a asignar
*/
  asignar(model: string, event: any) {
    this[model] = event;
  }


  esTemporal() {
    return (this.doc_tmp_id != null && this.doc_tmp_id != "") ? true : false;
  }

  disableBtnProducto() {
    if (this.bodega.length == 0 || this.observacion == "" ) {
      return true;
    }
    else {
      return false;
    }
  }

  ngOnInit(): void {

    this.doc_tmp_id = (this.data.doc_tmp_id != null && this.data.doc_tmp_id != "") ? this.data.doc_tmp_id : this.doc_tmp_id;
    this.listarBodegas();
    if (this.doc_tmp_id != null && this.doc_tmp_id !="" ) {
      this.consultarDetalleDevolucion();
      this.listarBodegaId();
      this.observacion = this.data.observacion;
    }
  }

  inicializarTabla() {
    let width = 150;
    let columns:any = [
        {name: 'Codigo', prop: 'codigo_producto', width: 150},
        {name: 'Descripcion', prop: 'descripcion', width: 600},
        {name: 'Molecula', prop: 'subClase', width: 220 },
        {name: 'Cantidad', prop: 'cantidad', width: 90},
        {name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 180},
        {name: 'Lote', prop: 'lote', width: 150},
        {name: 'Opcion',  prop: '', width: 70},
    ];
    this.colums.cols = columns;
}

}
