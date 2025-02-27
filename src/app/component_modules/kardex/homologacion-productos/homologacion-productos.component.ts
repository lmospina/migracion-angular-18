import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { kardexService } from '../../../services/kardex/kardex.service'
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import  ComunicacionesService  from '../../../services/comunicaciones.service';

@Component({
  selector: 'app-homologacion-productos',
  templateUrl: './homologacion-productos.component.html',
  styleUrls: ['./homologacion-productos.component.scss']
})
export class HomologacionProductosComponent implements OnInit, AfterViewInit {

  productosH: any = {cols: [], allColumns: [] }
  listadoProductosHmlgcion: any
  filtroBusqueda:string = ''
  opened_: boolean;
  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;

  constructor(private kardexService: kardexService,
    private _snackBar: SnackBarService,
    public tabla: Tabla,
    public form: Form,
    private comunicacionesService:ComunicacionesService) { }

  async ngOnInit(): Promise<void> {
    await this.listarHomologacionProductos()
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

  async listarHomologacionProductos(){
    let obj = {
      filtroBusqueda: this.filtroBusqueda
    }
    const response = await this.kardexService.listarHomologacionProductos(obj)
    if(this._snackBar.valError(response)) return;
    this.listadoProductosHmlgcion = response.payload
  }

  inicializarTabla() {
    let width = 100
    let columns:any = [
        {name: 'Producto Medipol', prop: 'descripcion_medipol', porcent: 40},
        {name: 'Producto Duana', prop: 'descripcion_duana', porcent: 40},
        {name: 'Ubicación', prop: 'ubicacion', porcent: 10}
    ];
    this.productosH.cols = columns;
  }

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    new ResizeObserver((entries) => {
        this.productosH.cols = this.tabla.responseTabla(this.productosH.cols, entries);
    }).observe(item);
  }

  async buscadorHomologaciones(event){
    if (this.form.enterOrNoButton(event.which)) {
      await this.listarHomologacionProductos()
      this.inicializarTabla()
      this.tabla.resizeTable(600);
    }
  }

  ngOnDestroy() {}

}
