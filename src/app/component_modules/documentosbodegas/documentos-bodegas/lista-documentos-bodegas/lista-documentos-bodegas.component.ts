import { Component, OnInit } from '@angular/core';
import { ListarDocumentosBodegasService } from '../../../../services/bodegas/listar-documentos-bodegas/listar-documentos-bodegas.service';

import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { ColumnMode } from '../../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../../helpers_g/texto';
import Tabla from '../../../../helpers_g/tabla';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { E007Component } from '../views_documentos/e007/e007.component';
import { Router } from "@angular/router";





@Component({
  selector: 'app-lista-documentos-bodegas',
  templateUrl: './lista-documentos-bodegas.component.html',
  styleUrls: ['./lista-documentos-bodegas.component.scss']
})
export class ListaDocumentosBodegasComponent implements OnInit {

  listaDocumentos: any = [];
  listado: any = [];

  constructor(
    private ListarDocumentosBodegasService: ListarDocumentosBodegasService,
    private _snackBar: SnackBarService,
    private texto: Texto,
    public tabla: Tabla,
    public dialog: MatDialog,
    private router: Router

  ) { }

  /**
   * meotodo consultarDocumentosUsuario - consulta los documentos de bodega
   * meotodo listarDocumentosUsuario - organizar los documentos de bodega
   * @returns 
   */

  async consultar_listado_documentos_usuario() {

    var obj = {};
     this.listado = await this.ListarDocumentosBodegasService.consultarDocumentosUsuario(obj);
    this.listaDocumentos = await this.ListarDocumentosBodegasService.listarDocumentosUsuario(this.listado);


    if (this._snackBar.valError(this.listaDocumentos)) return;

  }

  /**
   * metodo que abre la vista de gestios de documento
   * @param row - fila o documneto que se quiere gestionar
   */
  gestionar_documento(row) {
    console.log("row >>>>  ", row);

    var prefijo = row['Prefijo'];
    var element = null;
    
    for (let index = 0; index < this.listado.length; index++) {      
      if ( this.listado[index]['prefijo'] == prefijo) {        
         element = this.listado[index];
      }      
    }
    console.log("element >>>>>>>>>>>> ", element);

    // const dialogRef = this.dialog.open(E007Component, {
    //   height: '100%',
    //   width: '100%',
    //   data: {prefijo: row.Prefijo}
    // });

    this.router.navigate(['/documentosbodegas/#/E007'], {state: element} );

    const ruta = `documentosbodegas/#/${row.tipo}`;

    if (this.existeRuta(ruta)) {
      this.router.navigate([ruta], { state: element });
    } else {
      // Mostrar mensaje de que la ruta no está configurada
      this._snackBar.open('El documento no se encuentra parametrizado!!', 'e')
    }
  }

  existeRuta(ruta: string): boolean {
    const rutaConfigurada = this.router.config.find((route) => route.path === ruta);
    return !!rutaConfigurada;
  }

  async ngOnInit(): Promise<void> {
    await this.consultar_listado_documentos_usuario();

    this.inicializarTabla(this.documetosObj, this.listaDocumentos['documentos_salida']);
    this.inicializarTabla(this.documetosObj, this.listaDocumentos['documentos_entrada']);
    this.inicializarTabla(this.documetosObj, this.listaDocumentos['documentos_ajuste']);
    this.inicializarTabla(this.documetosObj, this.listaDocumentos['documentos_traslado']);

  }

  /************************ INICIA TABLA ************************/

  ColumnWidth = { /*orden:80*/ };
  ColumnName = {};
  scrollH: boolean = true;
  scrollV: boolean = true;
  ColumnMode = ColumnMode;
  documetosObj = { columns: [], allColumns: [] };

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
