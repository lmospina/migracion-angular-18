import { Component, OnInit } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from '../../../../helpers_g/tabla';
import { TemporalesDocumentosBodegasService } from 'src/app/services/bodegas/temporales-documentos-bodegas/temporales-documentos-bodegas.service';

@Component({
  selector: 'app-temporales-documentos-bodegas',
  templateUrl: './temporales-documentos-bodegas.component.html',
  styleUrls: ['./temporales-documentos-bodegas.component.scss']
})
export class TemporalesDocumentosBodegasComponent implements OnInit {

  filtroTemporal_id = "";
  listadoDocumentosTemporales: any[] = [];

  tipoDocumento: any = [];
  listaTipoDocumento: any = [];

  claseDocumento: any = []
  listaClaseDocumentos = [
    { tipo: 'I', descripcion: " Ingreso " },
    { tipo: 'E', descripcion: " Egreso " }
  ];


  colums: any = { ...this.tabla.columnas };


  constructor(
    private TemporalesDocumentosBodegasService: TemporalesDocumentosBodegasService,
    private _snackBar: SnackBarService,
    public tabla: Tabla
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
    

    this.listadoDocumentosTemporales = await this.TemporalesDocumentosBodegasService.listarDocumetosTemporales(obj);
    this.inicializarTabla();
    if (this._snackBar.valError(this.listadoDocumentosTemporales)) return;
  }


  ngOnInit(): void {
    this.tabla.resizeTable(600);

  }
  /********************** INICIA CODIGO TABLA **********************/
  inicializarTabla() {
    let width = 150;
    let columns: any = [
      { name: 'Clase de Documento', width: 140 },
      { name: 'Tipo Doc', width: 140 },
      { name: 'No. Doc', width: 140 },
      { name: 'Orden', width: 140 },
      { name: 'Descripción', width: 140 },
      { name: 'Usuario', width: 140 },
      { name: 'Fecha', width: 140 },
      { name: 'Opcion', width: 140 },

    ];
    this.colums.cols = columns;
    console.log('this.colums.cols', this.colums.cols);
  }

  administrarVisibilidad(administrarColumnas) {
    administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
    administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
    this.tabla.resizeTable(100);
}

}
