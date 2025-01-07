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
    this.paginaActual = event.offset + 1
    await this.buscarProductos()
  }

  formularioCrearRecepcion(){
    const dialogRef = this.dialog.open(FormCrearRegistroRecepcionComponent,{
      data: {},
      maxWidth: '95vw',
      // maxHeight: '95vh',
      width: '100%',
      // height: '100%',
      animation: { to: 'top' },
      disableClose: false,
    })

    dialogRef.afterClosed().subscribe(async result => {
      console.log("dialogRef.afterClosed ------------------- ",result);
      await this.buscarProductos()
    })
  }

  async verificarRecepcion(row){
    const dialogRef = this.dialog.open(FormVerificarRegistroRecepcionComponent,{
      data: row,
      maxWidth: '95vw',
      maxHeight: '95vh',
      width: '100%',
      height: '100%',
      animation: { to: 'top' },
      disableClose: false,
    })

    dialogRef.afterClosed().subscribe(async result => {
      console.log("dialogRef.afterClosed ------------------- ",result);
      await this.buscarProductos()
    })
  }


  //-----------------------------------Tabla-----------------------------------//

  subscribeOpenedMenu(){
    this.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_
      this.tabla.resizeTable(600)
    })
  }

  inicializarTabla() {
    let width = 150;
    let columns:any = [
        {name: '#Guia', prop: 'numero_guia', width: 1},
        {name: 'Transportador', prop: 'nombre_transportadora', width: 100},
        {name: 'Proveedor', prop: 'nombre_proveedor', width: 200},
        {name: 'Orden Compra', prop: 'numero_orden', width: 1},
        {name: 'Destino OC', prop: 'destino', width: 120},
        {name: 'Cajas', prop: 'cantidad_cajas', width: 1},
        {name: 'Neveras', prop: 'cantidad_neveras', width: 1},
        {name: 'Novedad', prop: 'descripcion_novedad', width: 150},
        {name: 'Estado', prop: 'descripcion_estado', width: 1},
        {name: 'F. Registro', prop: 'fecha_registro', width: 1},
        {name: 'Opciones', width: 1},
    ];
    this.columnas.cols = columns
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

}
