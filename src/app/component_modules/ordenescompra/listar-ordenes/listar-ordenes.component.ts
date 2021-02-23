import { Component, OnInit } from '@angular/core';
import { OrdenesCompraService } from '../../../services/ordenescompra/ordenesCompra.service';
import { ColumnMode } from '../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../helpers_g/texto';
import { MatDialog } from '@angular/material/dialog';
import { FormCrearOrdenCompraComponent } from './form-crear-orden-compra/form-crear-orden-compra.component';

@Component({
  selector: 'app-listar-ordenes',
  templateUrl: './listar-ordenes.component.html',
  styleUrls: ['./listar-ordenes.component.scss']
})
export class ListarOrdenesComponent implements OnInit {

  opened_:  boolean;
  listadoAutorizaciones : any[] = [];
  listadoOrdenes : any[] = [];
  ColumnWidth = {};
  ColumnName = {}; 
  fechaInicial = "";
  fechaFinal = "";
  scrollH:boolean = false;
  autorizacionesObj = { columns : [], allColumns : []};
  ColumnMode = ColumnMode;
  administrarColumnasAutorizaciones = { width_tabla : "100%", display_menu : "none" };
  empresaSeleccionada = "";
  opcionSelct = [
    { viewValue:"Generar orden de compra", value:"1" },
    { viewValue:"Subir archivo de ordenes", value:"2" }
  ];
  tiposBusqueda = [
    { viewValue:"Orden", value:"1", placeholder:"No. Orden" },
    { viewValue:"Proveedor", value:"2", placeholder:"Proveedor" },
    { viewValue:"Empresa", value:"3", placeholder:"Empresa" },
    { viewValue:"Sin ingreso", value:"4", placeholder:"Sin ingresos" }
  ];
  tiposOpcion = [
    { viewValue:"Vista previa", value:"1" },
    { viewValue:"Modificar", value:"2" },
    { viewValue:"Ver PDF", value:"3" },
    { viewValue:"Enviar por Email", value:"4" },
    { viewValue:"Novedades", value:"5" },
    { viewValue:"Bloquar OC", value:"6" },
    { viewValue:"Anular OC", value:"7" },
    { viewValue:"Logs OC", value:"8" }
  ];
  tipoBusquedaSeleccionada = "";
  tipoOpcionSeleccionada = "";
  placeholderBuscadores = "Buscar";
  filtroBusqueda = "";

  constructor(private OrdenesCompraService:OrdenesCompraService, public dialog: MatDialog) { }

  async ngOnInit(){
    await this.listarOrdenes();
    this.inicializarTabla();
    this.resizeTable(600);    
  }

  async listarOrdenes(){
    var obj = {
      fechaInicial: this.fechaInicial,
      fechaFinal: this.fechaFinal,
      terminoBusqueda: this.filtroBusqueda,
    };
    const dataListOrdenes = await this.OrdenesCompraService.obtenerOrdenes(obj);
    this.listadoOrdenes = this.OrdenesCompraService.listarOrdenes(dataListOrdenes);
  }

  obtenerOpcionSelect(event){
    console.log(event);
    (event === "1") ? this.formularioCrearOrden() : this.subirArchivoOrden();
  }

  obtenerTipoBusqueda($event){
    //event trae todo el objeto seleccionado, no solo el id
    this.tipoBusquedaSeleccionada = $event;
    this.placeholderBuscadores = this.tiposBusqueda[$event - 1].placeholder;
  }

  obtenerOpciones($event){
    this.tipoOpcionSeleccionada = $event;
  }

  obtenerFecha(type: String, event: any){
    var mes = event.getMonth() + 1;
    var fecha = (event.getFullYear() + '-' + mes + '-' + event.getDate()).toString();
    this.fechaInicial = (type == 'I') ? fecha : this.fechaInicial;
    this.fechaFinal = (type == 'F') ? fecha : this.fechaFinal;
  }

  inicializarTabla(){
    if(this.listadoOrdenes.length > 0){
      var keys = Object.keys(this.listadoOrdenes[0]);
      var columns = [];
      keys.map(column => {
        var width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 150;
        var name = !!(this.ColumnName[column]) ? this.ColumnName[column] : Texto.capitalize(column.replace(/_/g, " "));
        columns.push({prop:column, name:name, width:width});
      })
      this.autorizacionesObj.columns = columns;
      this.autorizacionesObj.allColumns = columns;
    }
  }

  toggle(col, columnsObj) {
    const isChecked = this.isChecked(col, columnsObj.columns);
    if (isChecked) {
      columnsObj.columns = columnsObj.columns.filter(c => {
        return c.name !== col.name;
      });
    } else {
      columnsObj.columns = [...columnsObj.columns, col];
    }
  }

  isChecked(col, columns) {
    return (
      columns.find(c => {
        return c.name === col.name;
      }) !== undefined
    );
  }

  resizeTable(time:number){
    setTimeout(()=>window.dispatchEvent(new Event('resize')),time);
  }

  administrarVisibilidad(administrarColumnas){
    administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%")?"calc(100% - 200px)":"100%";
    administrarColumnas.display_menu = (administrarColumnas.display_menu == "none")?"block":"none";
    this.resizeTable(100);
  }

  async buscadorOrdenes(event: any, filtro=""){
    if (event.which === 13 || event.which === 1){
      this.filtroBusqueda = (event.which === 13 ) ? event.target.value: filtro;
      await this.listarOrdenes();
      this.inicializarTabla();
      this.resizeTable(600);
    }
  }

  /******
  formularioCrearOrden: abre el modal para crear Ordenes
  Variables:
    dialogRef: Diseño del modal
  ******/
  formularioCrearOrden(){
    const dialogRef = this.dialog.open(FormCrearOrdenCompraComponent, {});
    dialogRef.afterClosed().subscribe(result => {});
  }

  /******
  subirArchivoOrden: abre el modal para subir archivos de orden de compra
  Variables:
    dialogRef: Diseño del modal
  ******/
  subirArchivoOrden(){
    const dialogRef = this.dialog.open(FormCrearOrdenCompraComponent, {});
    dialogRef.afterClosed().subscribe(result => {});
  }

}
