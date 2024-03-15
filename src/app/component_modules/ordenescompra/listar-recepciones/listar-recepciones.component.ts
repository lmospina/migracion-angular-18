import { Component, OnInit } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import ComunicacionesService from 'src/app/services/comunicaciones.service';
import { OrdenesCompraService } from '../../../services/ordenescompra/ordenesCompra.service';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { FormCrearRegistroRecepcionComponent } from './form-crear-registro-recepcion/form-crear-registro-recepcion.component';
import { FormVerificarRegistroRecepcionComponent } from './form-verificar-registro-recepcion/form-verificar-registro-recepcion.component';
import Texto from '../../../helpers_g/texto';
import Tabla from '../../../helpers_g/tabla';


@Component({
  selector: 'app-listar-recepciones',
  templateUrl: './listar-recepciones.component.html',
  styleUrls: ['./listar-recepciones.component.scss']
})
export class ListarRecepcionesComponent implements OnInit {

  //--------------------------Variables y Constructor--------------------------//

  titulo: any = ['Recepciones de Mercancía']
  filtro: any = ''
  fechaInicial: any
  fechaFinal: any
  paginaActual: number = 1
  page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
  opened_:  boolean
  loading: boolean = false
  columnas:any = {...this.tabla.columnas}
  listaRecepciones: any = []

  listadoRecepciones : any[] = [];
  ColumnWidth = {};
  ColumnName = {};
  filtroBusqueda = '';
  placeholderBuscadores = "Buscar";
  datasListVerificar : any[] = [];
  scrollH:boolean = false;
  recepcionesObj = {columns : []};
  administrarColumnasRecepciones = { width_tabla : "100%", display_menu : "none" };

  constructor(
    private comunicacionesService:ComunicacionesService,
    private ocService:OrdenesCompraService, 
    private _snackBar: SnackBarService,
    public dialog: NgDialogAnimationService,
    // public dialog: MatDialog, 
    private texto: Texto,
    public tabla: Tabla,
  ){ }


  //---------------------------------Funciones---------------------------------//

  async ngOnInit(){
    // await this.listarRecepciones('');
    this.subscribeOpenedMenu()
    this.inicializarTabla();
    this.tabla.resizeTable(600);
  }

  async buscarProductos(){
    await this.listarRecepciones(this.filtro)
  }

  async asignar(campo:string, $event){
    this[campo] = $event
  }

  async cambiarPagina(event: any): Promise<void> {
    if (this.paginaActual > event.offset + 1) {
        this.page.count -= this.page.limit
    }else{
        this.page.count += this.page.limit
    }
    this.paginaActual = event.offset + 1;
    await this.buscarProductos();
  }

  formularioCrearRecepcion(){
    const dialogRef = this.dialog.open(FormCrearRegistroRecepcionComponent,{
      data: {},
      maxWidth: '95vw',
      maxHeight: '95vh',
      width: '100%',
      height: '100%',
      animation: { to: 'top' },
      disableClose: false,
    })

    dialogRef.afterClosed().subscribe(async result => {
        console.log("dialogRef.afterClosed ------------------- ",result);        
    })
  }
  
  async verificarRecepcion(row){

  }


  //-----------------------------------Tabla-----------------------------------//

  subscribeOpenedMenu(){
    this.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      this.tabla.resizeTable(600);
    })
  }

  inicializarTabla() {
    let width = 150;
    let columns:any = [
        {name: '#Guia', prop: 'numero_guia', width: 1},
        {name: 'Transportador', prop: 'nombre_transportadora', width: 150},
        {name: 'Proveedor', prop: 'nombre_proveedor', width: 300},
        {name: 'Orden Compra', prop: 'numero_orden', width: 1},
        {name: 'Cajas', prop: 'cantidad_cajas', width: 1},
        {name: 'Neveras', prop: 'cantidad_neveras', width: 1},
        {name: 'Novedad', prop: 'descripcion_novedad', width: 150},
        {name: 'Estado', prop: 'descripcion_estado', width: 1},
        {name: 'F. Registro', prop: 'fecha_registro', width: 1},
        {name: 'Opciones', width: 1},
    ];
    this.columnas.cols = columns;
  }


  //---------------------------------Servicios---------------------------------//

  async listarRecepciones(terminoBusqueda){
    let obj = {
      page: this.paginaActual,
      pageSize: this.page.limit,
      filtro: terminoBusqueda,
      fechaIni: this.fechaInicial,
      fechaFin: this.fechaFinal,
    }
    let result = await this.ocService.get('listarRecepciones', obj)
    if(this._snackBar.valError(result)) return []
    this.listaRecepciones = result.payload
  }

  /******
  inicializarTabla: inicializa los nombres y el width de las columnas de la tabla
  Variables:
    listadoRecepciones: Guarda los datos de las recepciones que se muestran en la tabla
    keys - column: Contiene el key de todas las columnas de la tabla
    columns - recepcionesObj: Array que guarda las propiedades de todas la columnas de la tabla (name, key, width)
  ******/
  // inicializarTabla(){
  //   if(this.listadoRecepciones.length > 0){
  //     let keys = Object.keys(this.listadoRecepciones[0]);
  //     let columns = [];
  //     keys.map(column => {
  //       let width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 150;
  //       let name = !!(this.ColumnName[column]) ? this.ColumnName[column] : this.texto.capitalize(column.replace(/_/g, " "));
  //       columns.push({prop:column, name:name, width:width});
  //     })
  //     this.recepcionesObj.columns = columns;
  //   }
  // }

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
  // async buscadorRecepciones(event: any){
  //   if (event.which === 13){
  //     this.filtroBusqueda = event.target.value;
  //     await this.listarRecepciones();
  //     this.inicializarTabla();
  //     this.resizeTable(600);
  //   }
  // }




  /******
  formularioCrearRecepcion: abre el modal para crear recepciones
  Variables:
    dialogRef: Diseño del modal
  ******/
  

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
