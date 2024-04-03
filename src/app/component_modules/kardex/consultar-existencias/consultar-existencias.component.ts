import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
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
export class ConsultarExistenciasComponent implements OnInit, AfterViewInit {

  productos: any = {cols: [], allColumns: [] }
  listadoProductosExstncias: any
  empresas: any
  valueEmpresa: any = {descripcion: 'Todos', id: ''}
  filtroBusqueda:string = ''
  opened_: boolean
  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;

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
        {name: 'Empresa', prop: 'razon_social', porcent: 18},
        {name: 'Centro Utilidad', prop: 'centro', porcent: 18},
        {name: 'Farmacia', prop: 'bodega', porcent: 18},
        {name: 'Código', prop: 'codigo_producto', porcent: 15},
        {name: 'Nombre', prop: 'descripcion_producto', porcent: 50},
        {name: 'Existencia', prop: 'existencia', porcent: 8}
    ];
    this.productos.cols = columns;
  }

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    new ResizeObserver((entries) => {
        this.productos.cols = this.tabla.responseTabla(this.productos.cols, entries);
    }).observe(item);
  }

  ngOnDestroy() {}

}
