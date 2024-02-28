import { Component, Inject, OnInit } from '@angular/core';
import { validacionDespachosService } from 'src/app/services/validacionDespachos/validacionDespachos.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import Form from '../../../../helpers_g/form';
import Tabla from '../../../../helpers_g/tabla';
import Ramdom from '../../../../helpers_g/random';
import  ComunicacionesService  from '../../../../services/comunicaciones.service';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { AprobacionDespachoComponent } from '../validacion-egresos.component';

@Component({
    selector: 'app-multiple-despacho',
    templateUrl: './multiple-despacho.component.html',
    styleUrls: ['./multiple-despacho.component.scss']
})
export class DepachoMultiple implements OnInit {
  
  //--------------------------Variables y Constructor--------------------------//

  config  = {ctrl: this}
  listaClientes: any = []
  valueClientes: any
  listaFarmacias: any = []
  valueFarmacias: any
  selectTipo: boolean = false
  title: any = {cl: 'CLIENTES', fr: 'FARMACIAS'}
  filtroBusqueda: any
  listaDocDespacho: any

  page = {limit: (this.tabla.limit - 15), count: (this.tabla.limit - 15)*2, offset: 0, pageSize: (this.tabla.limit - 15), number: 1}
  paginaActual: number = 1
  columnas:any = {...this.tabla.columnas}
  opened_:  boolean
  loading: boolean = false

  constructor(public dialogRefG: MatDialogRef<AprobacionDespachoComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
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
    if (campo == 'selectTipo') {
      this[campo] = $event.checked
      // if ($event.checked) {
        //   this[campo] = $event.checked
      // }else{
        //   this[campo] = $event.checked
        // }
    }else if(campo == 'valueClientes'){
      await this.documentosDespachosPorCliente('')
    }else if(campo == 'valueFarmacias'){
      await this.documentosDespachosPorFarmacia('')
    }else if(campo == 'check'){

    }
  }

  async buscarProductos(){

  }

  async cambiarPagina(event: any): Promise<void> {
    if (this.paginaActual > event.offset + 1) {
        this.page.count -= this.page.limit
    }else{
        this.page.count += this.page.limit
    }
    this.paginaActual = event.offset + 1;
    // await this.documentosDespachosPorCliente('');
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
      {name: '', width: 1},
      {name: 'Documento Bodega', prop: 'descripcion', width: 0},
      {name: 'Cajas', width: 1},
      {name: 'Nevera', width: 1},
      {name: 'Bolsa', width: 1},
    ];
    this.columnas.cols = columns;
  }

  //---------------------------------Servicios---------------------------------//

  async listarClientesCiudad(terminoBusqueda){
    let obj = {
      ciudadId: '001',
      paisId: 'CO',
      departamento_id: '76',
      estado: '1',
      terminoBusqueda: terminoBusqueda
    }
    let result = await this.vdService.get('listarClientesCiudad', obj)
    if(this._snackBar.valError(result)) return []
    return this.listaClientes = result.payload
  }

  async listarCentrosUtilidadbodega(terminoBusqueda){
    let result = await this.vdService.get('listarCentrosUtilidadbodega', {terminoBusqueda: terminoBusqueda})
    if(this._snackBar.valError(result)) return []
    return this.listaFarmacias = result.payload
  }

  async documentosDespachosPorCliente(terminoBusqueda){
    this.loading = true
    let obj = {
      tipo_id: this.valueClientes.tipo_id_tercero,
      tercero_id: this.valueClientes.tercero_id,
      termino_busqueda: terminoBusqueda,
      estadoValidarDespachos: 1,
      page: this.paginaActual,
      pageSize: this.page.limit
    }

    let result = await this.vdService.get('documentosDespachosPorCliente', obj)
    if(this._snackBar.valError(result)) return []
    this.loading = false
    return this.listaDocDespacho = result.payload
  }

  async documentosDespachosPorFarmacia(terminoBusqueda){
    this.loading = true
    let obj = {
      farmacia_id: this.valueFarmacias.empresa_id,
      centro_utilidad_id: this.valueFarmacias.centro_utilidad_id,
      termino_busqueda: terminoBusqueda,
      estadoValidarDespachos: 1,
      page: this.paginaActual,
      pageSize: this.page.limit
    }

    let result = await this.vdService.get('documentosDespachosPorFarmacia', obj)
    if(this._snackBar.valError(result)) return []
    this.loading = false
    return this.listaDocDespacho = result.payload
  }

}