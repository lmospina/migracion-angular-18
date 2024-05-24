import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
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
export class ListaDocumentosBodegasComponent implements OnInit, AfterViewInit {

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
    this.tabla.resizeTable(600);

  }

  administrarVisibilidad(administrarColumnas) {
    administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
    administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
    this.tabla.resizeTable(100);
}



  /************************ INICIA TABLA ************************/

  ColumnWidth = { /*orden:80*/ };
  ColumnName = {};
  scrollH: boolean = true;
  scrollV: boolean = true;
  ColumnMode = ColumnMode;
  documetosObj = { columns: [], allColumns: [] };
  @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_1: ElementRef;
  @ViewChild('my_table_2', { static: false, read: ElementRef }) my_table_2: ElementRef;
  @ViewChild('my_table_3', { static: false, read: ElementRef }) my_table_3: ElementRef;
  @ViewChild('my_table_4', { static: false, read: ElementRef }) my_table_4: ElementRef;

  inicializarTabla(objColumns, data) {
    objColumns.columns = this.obtenercolumns(data);
    // objColumns.allColumns = this.obtenercolumns(data);
    console.log("objColumns.columns >>> ", objColumns.columns);

  }

  obtenercolumns(data) {

    let columns: any = [
      { name: 'tipo', prop: 'tipo', porcent: 4},
      { name: 'Prefijo', prop: 'Prefijo', porcent: 5},
      { name: 'Descripcion', prop: 'Descripcion', porcent: 40},
      { name: 'Opciones', prop: 'dft_action' , porcent: 4},
    ];
    this.documetosObj.columns = columns
    return columns;
  }

    ngAfterViewInit(): void {
        const item = this.my_table_1?.nativeElement;
        if (item) {
            new ResizeObserver((entries) => {
            this.documetosObj.columns = this.tabla.responseTabla(this.documetosObj.columns, entries);
            }).observe(item);
        }



        const item2 = this.my_table_2?.nativeElement;
        if (item2) {
            new ResizeObserver((entries) => {
                this.documetosObj.columns = this.tabla.responseTabla(this.documetosObj.columns, entries);
            }).observe(item2);
        }

        const item3 = this.my_table_3?.nativeElement;
        if (item3) {
            new ResizeObserver((entries) => {
                this.documetosObj.columns = this.tabla.responseTabla(this.documetosObj.columns, entries);
            }).observe(item3);
        }

        const item4 = this.my_table_4?.nativeElement;
        if (item4) {
            new ResizeObserver((entries) => {
                this.documetosObj.columns = this.tabla.responseTabla(this.documetosObj.columns, entries);
            }).observe(item4);
        }
    }





}
