import { Component, OnInit } from '@angular/core';
import { ListarDocumentosBodegasService } from '../../../../services/bodegas/listar-documentos-bodegas/listar-documentos-bodegas.service';

import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { ColumnMode } from '../../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../../helpers_g/texto';
import Tabla from '../../../../helpers_g/tabla';





@Component({
  selector: 'app-lista-documentos-bodegas',
  templateUrl: './lista-documentos-bodegas.component.html',
  styleUrls: ['./lista-documentos-bodegas.component.scss']
})
export class ListaDocumentosBodegasComponent implements OnInit {

  listaDocumentos : any = [];

  constructor(
    private ListarDocumentosBodegasService: ListarDocumentosBodegasService,
    private _snackBar: SnackBarService,
    private texto: Texto,
    public tabla: Tabla
  ) { }


  async consultar_listado_documentos_usuario() {

    var obj = {};
    const listado = await this.ListarDocumentosBodegasService.consultarDocumentosUsuario(obj);
    this.listaDocumentos = await this.ListarDocumentosBodegasService.listarDocumentosUsuario(listado);
    console.log("veamos XDXDXD >>>> ", this.listaDocumentos);


    if (this._snackBar.valError(this.listaDocumentos)) return;

  }

  gestionar_documento()
  {
    console.log("XDXDXD");
    
  }

  async ngOnInit(): Promise<void> {
    await this.consultar_listado_documentos_usuario();
    console.log("veamos this.listaDocumentos >>>> ",  this.listaDocumentos['documentos_traslado']);
    
    this.inicializarTabla(this.documetosObj, this.listaDocumentos['documentos_salida']);
    this.inicializarTabla(this.documetosObj, this.listaDocumentos['documentos_entrada']);
    this.inicializarTabla(this.documetosObj, this.listaDocumentos['documentos_ajuste']);
    this.inicializarTabla(this.documetosObj, this.listaDocumentos['documentos_traslado']);

  }

  /************************ INICIA TABLA ************************/

  ColumnWidth = { /*orden:80*/ };
  ColumnName = {};
  scrollH:boolean = true;
  ColumnMode = ColumnMode;
  documetosObj = { columns : [], allColumns : [] };

  inicializarTabla(objColumns, data){
    objColumns.columns = this.obtenercolumns(data);
    objColumns.allColumns = this.obtenercolumns(data);
  }

  obtenercolumns(data){
    if(data.length > 0){
      var keys = Object.keys(data[0]);
      var columns = [];
      keys.map(column => {
        var width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 150;
        var name = !!(this.ColumnName[column]) ? this.ColumnName[column] : this.texto.capitalize(column.replace(/_/g, " "));
        columns.push({prop:column, name:name, width:width});
      })
      return columns
    }
    return [];
  }
    

  


}
