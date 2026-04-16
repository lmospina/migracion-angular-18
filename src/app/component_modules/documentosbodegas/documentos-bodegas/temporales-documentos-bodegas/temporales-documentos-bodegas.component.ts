import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from '../../../../helpers_g/tabla';
import { TemporalesDocumentosBodegasService } from 'src/app/services/bodegas/temporales-documentos-bodegas/temporales-documentos-bodegas.service';
import { Router } from "@angular/router";
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import { I002Service } from 'src/app/services/bodegas/I002/i002.service';
import { I011Service } from 'src/app/services/bodegas/I011/i011.service';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';

@Component({
  selector: 'app-temporales-documentos-bodegas',
  templateUrl: './temporales-documentos-bodegas.component.html',
  styleUrls: ['./temporales-documentos-bodegas.component.scss']
})
export class TemporalesDocumentosBodegasComponent implements OnInit,AfterViewInit {

  filtroTemporal_id = "";
  listadoDocumentosTemporales: any[] = [];

  tipoDocumento: any = [];
  listaTipoDocumento: any = [];

  claseDocumento: any = []
  listaClaseDocumentos = [
    { tipo: 'I', descripcion: " Ingreso " },
    { tipo: 'E', descripcion: " Egreso " },
    { tipo: 'T', descripcion: " Translado " }
  ];

  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;

  colums: any = { ...this.tabla.columnas };


  constructor(
    private TemporalesDocumentosBodegasService: TemporalesDocumentosBodegasService,
    private _snackBar: SnackBarService,
    public tabla: Tabla,
    private router: Router,
    public dialog: MatDialog,
    private service: I002Service,
    private serviceI011: I011Service,
  ) { }

  /**
   * Metodo encargado se modificar las variables del componente
   * @param model nombre de la variable
   * @param event valor a asignar
   */
  asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    this[model] = event;
  }

  /**
   * lista los tipos de documento de acuerdo a la clase de documento
   */
  async listarTiposDocumentosBodegaEmpresa() {
    var obj = {
      invTipoMovimiento: this.claseDocumento.tipo
    }

    var tiposDocumentosBodegaEmpresa = await this.TemporalesDocumentosBodegasService.listarTiposDocumentosBodegaEmpresa(obj);
    if (this._snackBar.valError(tiposDocumentosBodegaEmpresa)) return;
    console.log("tiposDocumentosBodegaEmpresa >>> ", tiposDocumentosBodegaEmpresa.payload);
    this.listaTipoDocumento = tiposDocumentosBodegaEmpresa.payload;
  }

  async listarDocumetosTemporales(termino_busquedaTmp) {
    console.log("tipoDocumento >>>>  ", this.tipoDocumento);
    console.log("claseDocumento >>>>  ", this.claseDocumento);
    console.log("termino_busquedaTmp >>>>  ", termino_busquedaTmp);
    // console.log("termino_busquedaTmp 222222>>>>  ", termino_busquedaTmp['value']);

    var obj = {
      tipoDocGeneralId:  this.tipoDocumento.tipo_doc_bodega_id,
      invTipoMovimiento: this.claseDocumento.tipo,
      numeroDocumento: termino_busquedaTmp
    }

    console.log("OBJ >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ",  obj);

    const listado_documentos_temporales = await this.TemporalesDocumentosBodegasService.listarDocumetosTemporales(obj);
    console.log("listado_documentos_temporales >>> ", listado_documentos_temporales);
    this.listadoDocumentosTemporales = listado_documentos_temporales
    this.inicializarTabla();
    if (this._snackBar.valError(this.listadoDocumentosTemporales)) return;
  }


  gestionar_documento(row) {
    row.validaGD = true
    console.log("row >>>>  ", row);


    const ruta = `documentosbodegas/${row.tipo_doc_bodega_id}`;

    if (this.existeRuta(ruta)) {
      this.router.navigate([ruta], { state: row });
    } else {
      // Mostrar mensaje de que la ruta no está configurada
      this._snackBar.open('El documento no se encuentra parametrizado!!', 'e')
    }
  }

  existeRuta(ruta: string): boolean {
    const rutaConfigurada = this.router.config.find((route) => route.path === ruta);
    return !!rutaConfigurada;
  }


  async eliminarItem(row)
  {
    const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: `¿Eliminar temporal?`, mensaje: `Dese eliminar el temporal ${row.doc_tmp_id}?`} });
    dialogRef.afterClosed().subscribe(async result => {

        if(result == true){
            this.eliminar_item(row )
        }

    })
  }
  async eliminar_item(row)
  {


    if (row.tipo_doc_bodega_id == 'I002') {
      await this.deleteGetDocTemp(row)
      await this.listarDocumetosTemporales('');
    }else if (row.tipo_doc_bodega_id == 'I011'){
      let result = await this.consultarProductosValidados(row)
      await this.eliminarGetDocTemporal(row, result)
      await this.listarDocumetosTemporales('');
    }else if (row.tipo_doc_bodega_id == 'I015'){
      await this.deleteGetDocTemp_I015(row)
      await this.listarDocumetosTemporales('');
    }else{
      var obj = {
        doc_tmp_id: row.doc_tmp_id
      }

      // const eliminar_documento= await this.TemporalesDocumentosBodegasService.eliminarGetDocTemporal(obj);
      let eliminar_documento = await this.TemporalesDocumentosBodegasService.post('eliminarGetDocTemporal', obj);
      console.log("eliminar_documento >>>> ", eliminar_documento);
      if (this._snackBar.valError(eliminar_documento)) return;
      var a =this.listarDocumetosTemporales('');
    }
  }

  async consultarProductosValidados(row){
    let obj = {
      numero_doc: row.doc_tmp_id,
    }
    let result = await this.serviceI011.get('consultarProductosValidados', obj)
    if(this._snackBar.valError(result)) return []
    return result.payload
  }

  async eliminarGetDocTemporal(row, listado){
    this.serviceI011.comunicacionesService.showLoader()
    let obj = {
      doc_tmp_id: row.doc_tmp_id,
      numero: row.numero_edb,
      prefijo: row.prefijo,
      listado: listado
    }
    let result = await this.serviceI011.post('eliminarGetDocTemporal', obj);
    this.serviceI011.comunicacionesService.hideLoader()
    if (this._snackBar.valError(result)) return;
    this._snackBar.open(`Se elimino el documento temporal exitosamente`);
  }

  async deleteGetDocTemp(row){
    let obj = {
        itemId: '-1',
        tipoDelete: 2,
        ordenPedidoId: row.orden,
        docTmpId: row.doc_tmp_id
    }

    const dialogRef = this.dialog.open(DialogConfirmarComponent, {
        data: {title: 'Mensaje del Sistema', mensaje: 'Desea eliminar el documento?'},
    });

    dialogRef.afterClosed().subscribe(async result => {
        if(result === true){
            const response = await this.service.post('deleteGetDocTemp', obj);
            if(this._snackBar.valError(response)) return [];
            if (!response.error) {
                this._snackBar.open('Se elimino el documento correctamente', 's')
            }
        }
    })
}
  async deleteGetDocTemp_I015(row){
    let obj = {
      doc_tmp_id: row.doc_tmp_id,
      numero_documento: row.numero_factura,
      prefijo_documento: row.prefijo_idc,
    }

    const response = await this.service.post('eliminarGetDocTemporal', obj, 'I015');
    if (this._snackBar.valError(response)) return [];
    if (!response.error) {
      this._snackBar.open('Se elimino el documento correctamente', 's')
    }

}

  validarDelete(row)
  {
    var user = JSON.parse(localStorage.getItem('data') || '{}').usuario_id;
    return (row.usuario_id==user)?true:false;
  }


  ngOnInit(): void {
    this.tabla.resizeTable(600);
  }
  /********************** INICIA CODIGO TABLA **********************/
  inicializarTabla() {
    let width = 150;
    let columns: any = [
      //{ name: 'Clase de Documento',  prop:'tipo_movimiento', porcent: 17}, Nota: El tipo de documento se declara en la descripcion, se comenta la columna para eliminar redundancias en la tabla
      { name: 'Tipo Doc',  prop:'tipo_doc_bodega_id', porcent: 7},
      { name: 'No. Doc',  prop:'doc_tmp_id', porcent: 7},
      { name: 'Orden',  prop:'orden', porcent: 6},
      { name: 'Descripción',  prop:'tipo_clase_documento', porcent: 27},
      { name: 'Usuario',  prop:'nombre', porcent: 15 },
      { name: 'Fecha',  prop:'fecha_registro', porcent: 12 },
      { name: 'Opcion',  prop:'', porcent: 7 },

    ];
    this.colums.cols = columns;
    console.log('this.colums.cols', this.colums.cols);
  }

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    new ResizeObserver((entries) => {
        this.colums.cols = this.tabla.responseTabla(this.colums.cols, entries);
    }).observe(item);
}

  administrarVisibilidad(administrarColumnas) {
    administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
    administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
    this.tabla.resizeTable(100);
}

}
