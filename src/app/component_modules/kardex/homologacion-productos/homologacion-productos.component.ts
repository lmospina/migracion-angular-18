import { Component, OnInit } from '@angular/core';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { kardexService } from '../../../services/kardex/kardex.service'
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';

@Component({
  selector: 'app-homologacion-productos',
  templateUrl: './homologacion-productos.component.html',
  styleUrls: ['./homologacion-productos.component.scss']
})
export class HomologacionProductosComponent implements OnInit {

  productosH: any = {cols: [], allColumns: [] }
  listadoProductos: any
  filtroBusqueda:string = '';

  constructor(private kardexService: kardexService,
    private _snackBar: SnackBarService,
    public tabla: Tabla,
    public form: Form,) { }

  async ngOnInit(): Promise<void> {
    await this.listarHomologacionProductos()
    this.inicializarTabla()
    this.tabla.resizeTable(600);
  }

  async listarHomologacionProductos(){
    let obj = {
      filtroBusqueda: this.filtroBusqueda
    }
    const result = await this.kardexService.listarHomologacionProductos(obj)
    this.listadoProductos = result.payload
  }

  inicializarTabla() {
    let width = 100
    let columns:any = [
        {name: 'Producto Medipol', prop: 'descripcion_medipol', width: 130},
        {name: 'Producto Duana', prop: 'descripcion_duana', width: 90},
        {name: 'Ubicación', prop: 'torre', width: 365}
    ];
    this.productosH.cols = columns;
  }

  async buscadorHomologaciones(event){
    if (this.form.enterOrNoButton(event.which)) {
      await this.listarHomologacionProductos()
      this.inicializarTabla()
      this.tabla.resizeTable(600);
    }
  }

}
