import { Component, OnInit } from '@angular/core';
import { validacionDespachosService } from 'src/app/services/validacionDespachos/validacionDespachos.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import Form from '../../../helpers_g/form';
import Tabla from '../../../helpers_g/tabla';
import  ComunicacionesService  from '../../../services/comunicaciones.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import  { NgDialogAnimationService }  from '../../../services/dialog.service';

@Component({
  selector: 'app-validacion-egresos',
  templateUrl: './validacion-egresos.component.html',
  styleUrls: ['./validacion-egresos.component.scss']
})
export class ValidacionEgresosComponent implements OnInit {

  //--------------------------Variables y Constructor--------------------------//

  config  = {ctrl: this}
  titulo:any = ['Validacion Salidas']
  fechaFinal: any
  fechaInicial: any
  listaEmpresas: any = []
  valueEmpresas: any  
  listaDesAprobados: any = []
  // valueDesAprobados: any  
  tiposBusqueda: Array<any> = [
    { text: "Prefijo", value: 1, placeholder: "Prefijo" },
    { text: "Numero", value: 2, placeholder: "Numero" }
  ]
  filtroPrefijo: any
  filtroNumero: any
  valueTipoBusqueda: any = this.tiposBusqueda[0]
  paginaActual: number = 1
  page = {
      limit: 17,
      count: 34,
      offset: 0,
      pageSize: 10
  };
  columnas:any = {...this.tabla.columnas}
  opened_:  boolean
  loading: boolean = false

  constructor(
    private comunicacionesService:ComunicacionesService,
    private vdService:validacionDespachosService,
    private _snackBar: SnackBarService,
    public form: Form,
    public tabla: Tabla,
    public dialog: NgDialogAnimationService,
  ) { }  

  //---------------------------------Funciones---------------------------------//

  ngOnInit(): void {
    this.subscribeOpenedMenu()
    this.inicializarTabla();
    this.tabla.resizeTable(600);
  }

  async asignar(campo:string, $event){    
    this[campo] = $event
  }

  async buscarProductos(){
    let obj = {
      prefijo: this.filtroPrefijo,
      numero: this.filtroNumero,
      fechaInicial: this.fechaInicial,
      fechaFinal: this.fechaFinal,
      page: this.paginaActual,
      pageSize: this.page.limit,
      registroUnico: false,
      idPlantilla: 0
    }

    await this.listarDespachosAprobados(obj)
  }

  async visualizar(row){
    console.log("visualizar ---------------------------- ", row);    
  }

  async aprobarDespacho(){
    const dialogRef = this.dialog.open(AprobacionDespachoComponent,{      
      maxWidth: '90vw',
      maxHeight: '90vh',
      height: '100%',
      width: '100%',
      animation: { to: 'top' },
      disableClose: true,
    })

    dialogRef.afterClosed().subscribe(async result => {
        
    })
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
        {name: 'Observacion', prop: 'observacion', width: 500},
        {name: 'Cant Cajas', prop: 'cantidad_cajas', width: 3},
        {name: 'Cant Neveras', prop: 'cantidad_neveras', width: 2},
        {name: 'Cant Bolsas', prop: 'cantidad_bolsas', width: 3},
        {name: 'Fecha Registro', prop: 'fecha_registro1', width: 1},
        {name: 'Opciones', width: 1},
    ];
    this.columnas.cols = columns;
  }

  //---------------------------------Servicios---------------------------------//

  async listarEmpresas(terminoBusqueda){
    let result = await this.vdService.get('listarEmpresas', {empresaNombre: terminoBusqueda})
    if(this._snackBar.valError(result)) return []
    return this.listaEmpresas = result.payload    
  }

  async listarDespachosAprobados(obj){
    let result = await this.vdService.post('listarDespachosAprobados', obj)
    if(this._snackBar.valError(result)) return []
    return this.listaDesAprobados = result.payload    
  }

}


@Component({
  selector: 'app-aprobacion-despacho',
  templateUrl: './aprobacion-despacho.component.html',
  styleUrls: ['./validacion-egresos.component.scss']
})
export class AprobacionDespachoComponent implements OnInit {

  //--------------------------Variables y Constructor--------------------------//

  config  = {ctrl: this}
  paginaActual: number = 1
  page = {
    limit: 17,
    count: 34,
    offset: 0,
    pageSize: 10
  };
  columnas:any = {...this.tabla.columnas}
  opened_:  boolean
  loading: boolean = false
  listaEmpresas: any = []
  valueEmpresas: any  

  constructor(
    private comunicacionesService:ComunicacionesService,
    private vdService:validacionDespachosService,
    private _snackBar: SnackBarService,
    public form: Form,
    public tabla: Tabla,
  ) { }  

  //---------------------------------Funciones---------------------------------//

  ngOnInit(): void {
    // this.subscribeOpenedMenu()
    // this.inicializarTabla();
    this.tabla.resizeTable(600);
  }

  async asignar(campo:string, $event){    
    this[campo] = $event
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
        {name: 'Observacion', prop: 'observacion', width: 500},
        {name: 'Cant Cajas', prop: 'cantidad_cajas', width: 3},
        {name: 'Cant Neveras', prop: 'cantidad_neveras', width: 2},
        {name: 'Cant Bolsas', prop: 'cantidad_bolsas', width: 3},
        {name: 'Fecha Registro', prop: 'fecha_registro1', width: 1},
        {name: 'Opciones', width: 1},
    ];
    this.columnas.cols = columns;
  }

  //---------------------------------Servicios---------------------------------//

  async listarEmpresas(terminoBusqueda){
    let result = await this.vdService.get('listarEmpresas', {empresaNombre: terminoBusqueda})
    if(this._snackBar.valError(result)) return []
    return this.listaEmpresas = result.payload    
  }


}