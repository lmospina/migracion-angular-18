import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ColumnMode } from '@swimlane/ngx-datatable';
import Texto from 'src/app/helpers_g/texto';
import { ListarClientesDocumentosService } from 'src/app/services/bodegas/ListarClientesDocumentos/listar-clientes-documentos.service';
import { E007Component } from '../e007/e007.component';



@Component({
  selector: 'app-listar-clientes-documentos',
  templateUrl: './listar-clientes-documentos.component.html',
  styleUrls: ['./listar-clientes-documentos.component.scss']
})
export class ListarClientesDocumentosComponent implements OnInit {

  tipoFiltro: object = {};
  cliente: string = "";
  listaCliente: any = [];
  listaTipoTerceros: any = [];


  constructor(
    public dialogRef: MatDialogRef<E007Component>,
    private ListarClientesDocumentosService: ListarClientesDocumentosService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private texto: Texto
  ) { }

  seleccionarTipoFiltro(event) {
    console.log("event >>> ", event);

    this.tipoFiltro = event;
  }


  async buscarCliente(event) {

    var obj = {
      tipoTercero: this.tipoFiltro['id'],
      filtroBusqueda: this.cliente
    }

    this.listaCliente = await this.ListarClientesDocumentosService.buscarCliente(obj);
    this.inicializarTabla(this.detalleOrdenObj, this.listaCliente);
  }

  async obtenerTiposTerceros() {

    this.listaTipoTerceros = await this.ListarClientesDocumentosService.listarTiposTerceros();
    
    console.log("this.listaTipoTerceros >>>>>>>>>>>> ", this.listaTipoTerceros);
    this.tipoFiltro =this.listaTipoTerceros[0];
    console.log("this.tipoFiltro 111 >>> ", this.tipoFiltro);


  }

  seleccionarCliente(cliente) {
    console.log(">>>>>>>");

    this.dialogRef.close(cliente);

  }



  onClose() {
    this.dialogRef.close();
  }


  ngOnInit(): void {
    this.obtenerTiposTerceros();
    console.log("this.tipoFiltro 222 >>> ", this.tipoFiltro);

    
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
