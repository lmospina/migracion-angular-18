import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { ColumnMode } from '@swimlane/ngx-datatable';
import Texto from 'src/app/helpers_g/texto';
import { ListarClientesDocumentosService } from 'src/app/services/bodegas/ListarClientesDocumentos/listar-clientes-documentos.service';
import { E007Component } from '../e007/e007.component';

@Component({
  selector: 'app-listar-seleccionar-lote-documentos',
  templateUrl: './listar-seleccionar-lote-documentos.component.html',
  styleUrls: ['./listar-seleccionar-lote-documentos.component.scss']
})
export class ListarSeleccionarLoteDocumentosComponent implements OnInit {

  listaLotes: any = [];

  constructor(
    private ListarClientesDocumentosService: ListarClientesDocumentosService,
    private dialogRef: MatDialogRef<E007Component>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private texto: Texto
  ) { }


  async listarLotes() {

    var obj = {
      codigo: this.data.codigo_producto
    }
    this.listaLotes = await this.ListarClientesDocumentosService.listarLotes(obj);
    this.inicializarTabla(this.detalleOrdenObj, this.listaLotes)

  }

  async seleccionarLote(lote) {

    var obj = {
      tipo_id_tercero: "tipo_id_tercero",
      tercero_id: "tercero_id",
      observacion: this.data.observacion,
      concepto_egreso_id: "concepto_egreso_id",
      bodegas_doc_id: this.data.bodegas_doc_id
    }

    var newDocumento = await this.ListarClientesDocumentosService.newDocTemporal(obj)
    console.log("lote >>>>>>>>> ", lote);
  }

  onClose() {
    this.dialogRef.close();


  }

  ngOnInit(): void {
    this.listarLotes();
    console.log("data >>>>>>>>>>>>>> ", this.data);

  }

  /********************** INICIA CODIGO TABLA **********************/

  administrarColumnasDetalleOrden = { width_tabla: "100%", display_menu: "none" };
  ColumnMode = ColumnMode;
  scrollH: boolean = false;
  ColumnWidth = {};
  ColumnName = {};
  detalleOrdenObj = { columns: [], allColumns: [] };

  inicializarTabla(objColumns, data) {
    objColumns.columns = this.obtenercolumns(data);
    objColumns.allColumns = this.obtenercolumns(data);
  }


  obtenercolumns(data) {
    if (data.length > 0) {
      var keys = Object.keys(data[0]);
      var columns = [];
      keys.map(column => {
        var width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 150;
        var name = !!(this.ColumnName[column]) ? this.ColumnName[column] : this.texto.capitalize(column.replace(/_/g, " "));
        columns.push({ prop: column, name: name, width: width });
      })
      return columns
    }
    return [];
  }


}
