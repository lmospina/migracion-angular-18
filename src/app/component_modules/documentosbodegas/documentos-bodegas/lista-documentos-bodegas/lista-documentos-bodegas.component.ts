import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { ListarDocumentosBodegasService } from '../../../../services/bodegas/listar-documentos-bodegas/listar-documentos-bodegas.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { ColumnMode } from '@swimlane/ngx-datatable';
import Texto from '../../../../helpers_g/texto';
import Tabla from '../../../../helpers_g/tabla';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { E007Component } from '../views_documentos/e007/e007.component';
import { Router } from "@angular/router";






@Component({
  selector: 'app-lista-documentos-bodegas',
  templateUrl: './lista-documentos-bodegas.component.html',
  styleUrls: ['./lista-documentos-bodegas.component.scss']
})
export class ListaDocumentosBodegasComponent implements OnInit, AfterViewInit {



  listaDocumentos: any = [];
  listado: any = [];
  @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_1: ElementRef;



  constructor(
    private srvc: ListarDocumentosBodegasService,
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
    //  this.listado = await this.ListarDocumentosBodegasService.consultarDocumentosUsuario({});
    let response = await this.srvc.get('consultarDocumentosUsuario', {});
    this.listado = response.payload;
     if (this._snackBar.valError(this.listaDocumentos)) return;
    this.listaDocumentos =  this.srvc.listarDocumentosUsuario(this.listado);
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
      console.log("listado >>>>>>>>>>>> ", prefijo);
      if ( this.listado[index]['prefijo'] == prefijo) {
         element = this.listado[index];
      }
    }
    console.log("element >>>>>>>>>>>> ", prefijo);
    console.log("element >>>>>>>>>>>> ", element);
    console.log(`documentosbodegas/${row.tipo}`);

    // const dialogRef = this.dialog.open(E007Component, {
    //   height: '100%',
    //   width: '100%',
    //   data: {prefijo: row.Prefijo}
    // });

    const ruta = `documentosbodegas/${row.tipo}`;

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
    await this.ngAfterViewInit();
  }

  /************************ INICIA TABLA ************************/

  ColumnWidth = { /*orden:80*/ };
  ColumnName = {};
  scrollH: boolean = false;
  scrollV: boolean = true;
  ColumnMode = ColumnMode;
  documetosObj = { columns: [], allColumns: [] };

  inicializarTabla(objColumns, data) {
    objColumns.columns = this.obtenercolumns(data);
    // objColumns.allColumns = this.obtenercolumns(data);
    console.log("objColumns.columns >>> ", objColumns.columns);


  }


  obtenercolumns(data) {
    let columns: any = [
      { name: 'tipo', prop: 'tipo', porcent: 12.5},
      { name: 'Prefijo', prop: 'Prefijo', porcent: 16.5},
      { name: 'Descripcion', prop: 'Descripcion',porcent: 55},
      { name: 'Opciones', prop: 'dft_action',porcent: 19}
    ];
    return columns;
  }

    ngAfterViewInit(): void {
        const item = this.my_table_1.nativeElement;
        new ResizeObserver((entries) => {
            this.documetosObj.columns = this.tabla.responseTabla(this.documetosObj.columns, entries);
        }).observe(item);
    }

}
