import { Component, OnInit } from '@angular/core';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { kardexService } from '../../../services/kardex/kardex.service'
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import  ComunicacionesService  from '../../../services/comunicaciones.service';

@Component({
  selector: 'app-consultar-existencias',
  templateUrl: './consultar-existencias.component.html',
  styleUrls: ['./consultar-existencias.component.scss']
})
export class ConsultarExistenciasComponent implements OnInit {

  productos: any = {cols: [], allColumns: [] }
  listadoProductosExstncias: any
  empresas: any
  valueEmpresa: any = {descripcion: 'Todos', id: ''}
  filtroBusqueda:string = ''
  opened_: boolean

  constructor(private kardexService: kardexService,
    private _snackBar: SnackBarService,
    public tabla: Tabla,
    public form: Form,
    private comunicacionesService:ComunicacionesService) { }

  async ngOnInit(): Promise<void> {
    await this.listarEmpresas()
    await this.listarExistenciasProducto();
    this.subscribeOpenedMenu()
    this.inicializarTabla()
    this.tabla.resizeTable(600);
  }

  subscribeOpenedMenu(){
    this.comunicacionesService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      console.log("cambió opened");
      this.tabla.resizeTable(600);
    })
  }

  async listarEmpresas(){
    const response = await this.kardexService.listarEmpresas({})
    if(this._snackBar.valError(response)) return []; 
    response.payload.unshift({descripcion: 'Todos', laboratorio_id: ''});
    this.empresas = response.payload
  }

  async listarExistenciasProducto(){
    let obj = {
      empresaSeleccionada: this.valueEmpresa.id,
      filtroBusqueda: this.filtroBusqueda
    }

    const response = await this.kardexService.listarExistenciasProducto(obj)
    if(this._snackBar.valError(response)) return;
    this.listadoProductosExstncias = response.payload
  }

  async buscadorExistencias(event){
    if (this.form.enterOrNoButton(event.which)) {
      await this.listarExistenciasProducto()
      this.inicializarTabla()
      this.tabla.resizeTable(600);
    }
  }

  asignar(campo:string, $event){
    this[campo] = $event;
  }

  inicializarTabla() {
    let width = 150;
    let columns:any = [
        {name: 'Empresa', prop: 'razon_social', width: 230},
        {name: 'Centro Utilidad', prop: 'centro', width: 170},
        {name: 'Farmacia', prop: 'bodega', width: 190},
        {name: 'Código', prop: 'codigo_producto', width: 110},
        {name: 'Nombre', prop: 'descripcion_producto', width: 650},
        {name: 'Existencia', prop: 'existencia', width: 100}
    ];
    this.productos.cols = columns;
  }

  ngOnDestroy() {}

}
