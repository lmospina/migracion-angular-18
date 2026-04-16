import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import { Router } from "@angular/router";
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import Tabla from 'src/app/helpers_g/tabla';
import { I014Service } from 'src/app/services/bodegas/I014/i014.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';

@Component({
  selector: 'app-i014',
  templateUrl: './i014.component.html',
  styleUrls: ['./i014.component.scss']
})
export class I014Component implements OnInit {

  data = null;
  doc_tmp_id: string = "";
  observacion: string = "";

  listaClientes:any = [];
  cliente: any = [];
  listaRemisiones:any = [];
  remision: any = [];
  productosRemisiones:any = [];
  productosDevueltos:any = [];

  totales = {
    valorSubTotal: 0,
    valorIva: 0,
    valorRetFte: 0,
    valorRetIca: 0,
    valorRetIva: 0,
    valorTotal: 0,
  }


  colums: any = { ...this.tabla.columnas };
  config  = {ctrl: this};

  constructor(
    private router: Router,
    public tabla: Tabla,
    private _snackBar: SnackBarService,
    private  service: I014Service,
    public dialog: MatDialog,


  ) {
    this.data = this.router.getCurrentNavigation().extras.state;
  }

  asignar(model: string, event: any) {
    this[model] = event;
  }

  esTemporal() {
    return (this.doc_tmp_id != null && this.doc_tmp_id != "") ? true : false;
  }


  async listarClientes(termino_busqueda)
  {

    var obj = {
      termino_busqueda,
      esTemporal: (this.doc_tmp_id == '')?false:true
    }

    if (this.esTemporal()) {
      obj['termino_busqueda']=this.data.tercero_id
      obj['tipo_id_tercero']=this.data.tipo_id_tercero
    }

    let lista_cliente = await this.service.get('listarClientes', obj);
    if (this._snackBar.valError(lista_cliente)) return;
    this.listaClientes = lista_cliente.payload;
    return  this.listaClientes;
  }

  async listarRemisiones()
  {

    var obj =
    {
      tipo_documento: this.cliente.tipo_id_tercero,
      documento: this.cliente.tercero_id,
      esTemporal: (this.doc_tmp_id == '')?false:true
    }

    if (this.esTemporal()) {
      obj['numero']= this.data.numero
      obj['prefijo_idc']= this.data.prefijo_idc
    }

    let listar_remisiones = await this.service.get('listarRemisiones', obj);
    if (this._snackBar.valError(listar_remisiones)) return;
    this.listaRemisiones = listar_remisiones.payload;
  }

  async listarProductosRemision()
  {

    var obj = {
      numero_doc: this.remision.numero,
      prefijo: this.remision.prefijo
    }

    let listar_productos_remision = await this.service.get('listarProductosRemision', obj);
    if (this._snackBar.valError(listar_productos_remision)) return;
    this.productosRemisiones = listar_productos_remision.payload;
    this.inicializarTabla();
  }

  async newDocTemporal()
  {

    var obj = {
      bodegas_doc_id: this.data.bodegas_doc_id,
      observacion: this.observacion,
      abreviatura: this.data.prefijo,
      tipo_id_tercero: this.cliente.tipo_id_tercero,
      tercero_id: this.cliente.tercero_id,
      prefijo_factura: this.remision.prefijo,
      numero_factura: this.remision.numero,
    }

    let new_doc_temporal = await this.service.post('newDocTemporal', obj);
    if (this._snackBar.valError(new_doc_temporal)) return;
    this.doc_tmp_id = new_doc_temporal.payload;
    this.consultarProductosDevueltos();
  }

  async consultarProductosDevueltos()
  {
    let productos_devueltos = await this.service.get('consultarProductosDevueltos', {doc_tmp_id:this.doc_tmp_id});
    if (this._snackBar.valError(productos_devueltos)) return;
    this.productosDevueltos=productos_devueltos.payload;
    this.renderTotales()
    this.inicializarTabla();
  }

  renderTotales()
  {
    for(const producto of this.productosDevueltos)
    {
      this.totales.valorSubTotal += parseFloat(producto.total_costo);
      this.totales.valorIva += parseFloat(producto.iva);
    }
    this.totales.valorTotal = this.totales.valorSubTotal;
    this.totales.valorSubTotal = ((this.totales.valorSubTotal - this.totales.valorIva));
}

  async crearDocumento()
  {
    var obj = {
      doc_tmp_id:this.doc_tmp_id,
      tipo_id_tercero: this.cliente.tipo_id_tercero,
      tercero_id: this.cliente.tercero_id,
      nombre_tercero:this.cliente.nombre_tercero,
      prefijo_doc_cliente: this.remision.prefijo,
      numero_doc_cliente: this.remision.numero,
      valor_total:this.totales.valorTotal
    }
    this.service.comunicacionesService.showLoader();
    let docCreado = await this.service.post('crearDocumento', obj);
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(docCreado)) return;
    var response_html = docCreado.payload.namePdf.replace('.pdf', '.html')
    let namePdf = '../../../../assets/documents_generated/generals/' + response_html
    window.open(namePdf, '_blank')
    this.router.navigate(['/documentosbodegas/DocumentosBodegas']);

  }
  async eliminarGetDocTemporal()
  {
    const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: `¿Eliminar temporal?`, mensaje: `Dese eliminar el temporal del documento?`} });
    dialogRef.afterClosed().subscribe(async result => {
        if(result == false){
            return;
        }
        let eliminar_get_doc_temporal = await this.service.post('eliminarGetDocTemporal', {doc_tmp_id:this.doc_tmp_id});
        if (this._snackBar.valError(eliminar_get_doc_temporal)) return;
        this._snackBar.open(`Se borro el documento exitosamente`);
        this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
    })
  }

  async ngOnInit(): Promise<void> {
    console.log("this.data in I014 >>> ", this.data);

    this.doc_tmp_id = (this.data.doc_tmp_id != null && this.data.doc_tmp_id != "") ? this.data.doc_tmp_id : this.doc_tmp_id;
    if (this.esTemporal()) {
      this.observacion = this.data.observacion;
      await this.listarClientes("");
      this.cliente = this.listaClientes[0];
      await this.listarRemisiones()
      this.remision = this.listaRemisiones[0];
      await this.listarProductosRemision();
      await this.consultarProductosDevueltos();
    }

  }

  inicializarTabla() {

    let columns: any = [
      { name: 'Torre', prop: 'torre', width: 150 },
      { name: 'Codigo', prop: 'codigo_producto', width: 150 },
      { name: 'Descripcion', prop: 'descripcion_producto', width: 450 },
      { name: 'Cantidad', prop: 'cantidad', width: 150 },
      { name: 'Fecha. Vencimiento', prop: 'fecha_vencimiento', width: 250 },
      { name: 'Lote', prop: 'lote', width: 150 },
      { name: 'IVA(%)', prop: 'porc_iva', width: 150 },
      { name: 'VLR/U', prop: 'valor_unitario', width: 150 },
      { name: 'Cantidad Ingresar', prop: 'cantidad', width: 150 },
    ];
    this.colums.cols = columns;

    if (this.esTemporal()) {
      let columns_devolucion: any = [
        { name: 'Torre', prop: 'torre', width: 150 },
        { name: 'Codigo', prop: 'codigo_producto', width: 150 },
        { name: 'Descripcion', prop: 'descripcion', width: 450 },
        { name: 'Fecha. Vencimiento', prop: 'fecha_vencimiento', width: 250 },
        { name: 'Lote', prop: 'lote', width: 150 },
        { name: 'Cantidad', prop: 'cantidad', width: 150 },
        { name: 'Gravamen(%)', prop: 'porcentaje_gravamen', width: 150 },
        { name: 'Costo', prop: 'total_costo', width: 150 },

      ];
      this.colums.cols_devolucion = columns_devolucion;
    }
  }

}
