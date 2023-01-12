import { Component, OnInit } from '@angular/core';
import { OrdenesCompraService } from '../../../services/ordenescompra/ordenesCompra.service';
import { ColumnMode } from '../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../helpers_g/texto';
import { MatDialog } from '@angular/material/dialog';
import { FormCrearRegistroRecepcionComponent } from './form-crear-registro-recepcion/form-crear-registro-recepcion.component';
import { FormVerificarRegistroRecepcionComponent } from './form-verificar-registro-recepcion/form-verificar-registro-recepcion.component';


@Component({
  selector: 'app-listar-recepciones',
  templateUrl: './listar-recepciones.component.html',
  styleUrls: ['./listar-recepciones.component.scss']
})
export class ListarRecepcionesComponent implements OnInit {

  listadoRecepciones : any[] = [];
  ColumnWidth = {};
  ColumnName = {};
  fechaInicial = '';
  fechaFinal = '';
  filtroBusqueda = '';
  placeholderBuscadores = "Buscar";
  datasListVerificar : any[] = [];
  scrollH:boolean = false;
  recepcionesObj = {columns : []};
  ColumnMode = ColumnMode;
  administrarColumnasRecepciones = { width_tabla : "100%", display_menu : "none" };

  constructor(private OrdenesCompraService:OrdenesCompraService, public dialog: MatDialog, private texto: Texto){ }

  async ngOnInit(){
    await this.listarRecepciones();
    this.inicializarTabla();
    this.resizeTable(600);
  }

  /******
  listarRecepciones: Obtiene todos los registros de recepciones
  Variables:
    dataListRecepciones: Guarda todos los datos de de todas las recepciones
    datasListVerificar: Guarda los datos que son necesarios para verificar la recepcion
    listadoRecepciones: Guarda los datos de las recepciones que se muestran en la tabla
  ******/
  async listarRecepciones(){
    let obj = {
      fechaini: this.fechaInicial,
      fechafin: this.fechaFinal,
      filtro: this.filtroBusqueda
    }
    const dataListRecepciones = await this.OrdenesCompraService.obtenerRecepciones(obj);
    if (!dataListRecepciones.error){
      for(let data of dataListRecepciones.payload){
        this.datasListVerificar.push({
          temperatura: data.temperatura_neveras,
          proveedor: data.direccion_proveedor,
          facturaId: data.numero_factura,
          recepcionId: data.id,
          dispositivosUd: data.contiene_dispositivos,
          No_Guia: data.numero_guia,
          Transportador: data.nombre_transportadora,
          Orden_Compra: data.numero_orden,
          Cajas: data.cantidad_cajas,
          Neveras: data.cantidad_neveras,
          Novedad: data.descripcion_novedad,
          Estado: data.descripcion_estado,
          F_Registro: data.fecha_registro
        });
      }
    }
    this.listadoRecepciones = this.OrdenesCompraService.listarRecepciones(dataListRecepciones);
  }

  /******
  inicializarTabla: inicializa los nombres y el width de las columnas de la tabla
  Variables:
    listadoRecepciones: Guarda los datos de las recepciones que se muestran en la tabla
    keys - column: Contiene el key de todas las columnas de la tabla
    columns - recepcionesObj: Array que guarda las propiedades de todas la columnas de la tabla (name, key, width)
  ******/
  inicializarTabla(){
    if(this.listadoRecepciones.length > 0){
      let keys = Object.keys(this.listadoRecepciones[0]);
      let columns = [];
      keys.map(column => {
        let width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 150;
        let name = !!(this.ColumnName[column]) ? this.ColumnName[column] : this.texto.capitalize(column.replace(/_/g, " "));
        columns.push({prop:column, name:name, width:width});
      })
      this.recepcionesObj.columns = columns;
    }
  }

  /******
  toggle: Permite habilitar o deshabilitar la vista de columnas de la tabla
  Variables:
    col: Guarda los datos de las recepciones que se muestran en la tabla
    columnsObj: Contiene las propiedades de todas la columnas de la tabla (name, key, width)
    isChecked: booleano que nos indican si quieo deshabilitar o habilitar la columna
  ******/
  toggle(col: any, columnsObj: any) {
    const isChecked = this.isChecked(col, columnsObj.columns);
    if (isChecked) {
      columnsObj.columns = columnsObj.columns.filter(c => {
        return c.name !== col.name;
      });
    } else {
      columnsObj.columns = [...columnsObj.columns, col];
    }
  }

  isChecked(col: any, columns: any[]) {
    return (
      columns.find(c => {
        return c.name === col.name;
      }) !== undefined
    );
  }

  /******
  resizeTable: Redimensiona el tamaño la tabla
  Variables:
    time: tiempo de espera para ejecutar la accion
  ******/
  resizeTable(time:number){
    setTimeout(()=>window.dispatchEvent(new Event('resize')), time);
  }

  /******
  administrarVisibilidad: muestra el menu con el nombre de las columnas de la tabla
  Variables:
    administrarColumnas: Contiene las propiedades de todas la columnas de la tabla (name, key, width)
  ******/
  administrarVisibilidad(administrarColumnas: any){
    administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)":"100%";
    administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block":"none";
    this.resizeTable(100);
  }

  /******
  obtenerFecha: obtiene la fecha en formato YYYY-M-D
  Variables:
    mes: mes de la fecha obtenida
    fecha: Guarda la fecha en formato YYYY-M-D
  ******/
  obtenerFecha(type: String, event: any){
    //let mes = event.getMonth() + 1;
    //let fecha = (event.getFullYear() + '-' + mes + '-' + event.getDate()).toString();
    let fecha = event;
    this.fechaInicial = (type == 'I') ? fecha : this.fechaInicial;
    this.fechaFinal = (type == 'F') ? fecha : this.fechaFinal;
  }

  /******
  buscadorRecepciones: Muestra los resultados obtenidos al hacer una busqueda
  Variables:
    filtroBusqueda: String escrito en el campo de busqueda
    event: detecta la tecla que se presiono al confirmar la busqueda
  ******/
  async buscadorRecepciones(event: any){
    if (event.which === 13){
      this.filtroBusqueda = event.target.value;
      await this.listarRecepciones();
      this.inicializarTabla();
      this.resizeTable(600);
    }
  }

  /******
  formularioCrearRecepcion: abre el modal para crear recepciones
  Variables:
    dialogRef: Diseño del modal
  ******/
  formularioCrearRecepcion(){
    const dialogRef = this.dialog.open(FormCrearRegistroRecepcionComponent, {});

    dialogRef.afterClosed().subscribe(result => {});
  }

  /******
  formularioVerificarRecepcion: abre el modal para verificar recepciones
  Variables:
    col: informacion que se muestra en la tabla
    dialogRef: Diseño del modal
    datasListVerificar: Datos adicionales necesarios para verificar una recepcion
  ******/
  formularioVerificarRecepcion(col: any){
    let index = 0;
    for(let data of this.datasListVerificar){
      if (col.No_Guia === data.No_Guia){
        break;
      }
      index++;
    }

    const dialogRef = this.dialog.open(FormVerificarRegistroRecepcionComponent, {
      data: {obj: this.datasListVerificar[index]}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result)
        this.listadoRecepciones[index].Estado ="Finalizada";
    });
  }
}
