import { Component, OnInit, Inject } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { ListarOrdenesComponent } from '../listar-ordenes.component';
import { ListarRecepcionesService } from '../../../../services/ordenescompra/listar-recepciones/listar-recepciones.service';
import {FormBuilder, FormGroup, FormControl, FormArray} from '@angular/forms';
import { ColumnMode } from '../../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../../helpers_g/texto';
import { MatStepper } from '@angular/material/stepper';

@Component({
  selector: 'app-form-crear-orden-compra',
  templateUrl: './form-crear-orden-compra.component.html',
  styleUrls: ['./form-crear-orden-compra.component.scss']
})
export class FormCrearOrdenCompraComponent implements OnInit {

  proveedores : any[] = [];
  undNegocio: any[] = [];
  bodega: any[] = [];
  productosOrdenes : any[] = [];
  allproducts : any[] = [];
  laboratorio : any[] = [];
  observacion = "";
  observacion1 = "";
  _width = "100%";
  proveedorSeleccionado = "";
  negocioSeleccionado = "";
  bodegaSeleccionada = "";
  laboratorioSeleccionado = "";
  productordenesObj = {columns : []};
  allproductsobj = {columns : []};
  ColumnWidth = {descripcion_producto: 300, opciones: 200};
  ColumnName = {};
  ColumnMode = ColumnMode;
  administrarColumnasProductsOrdenes = { width_tabla : "100%", display_menu : "none" };
  placeholderBuscadores = "Filtrar productos";
  placeholderBuscarProducts = "Buscar productos";
  showStep = "show";
  filtroBusquedaProduct : string = "";
  filtroProductOrden : string;
  disableButton : boolean = false;

  constructor(
    public dialogRef: MatDialogRef<ListarOrdenesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any, 
    private ListarRecepcionesService:ListarRecepcionesService, 
    public dialog: MatDialog,
    private _formBuilder: FormBuilder)  { }

  ngOnInit(){
    this.listarProductosOrdenes();
    this.inicializarTabla(this.productordenesObj, this.productosOrdenes);
    this.resizeTable(600);
    this.obtenerProveedores();
    this.obtenerUnidadNegocios();
    this.obtenerBodegas();
  }

  /******
  listarProductosOrdenes: finaliza la verificacion de la recepcion
  Variables:
    productoslistRecepciones: Guarda todos los datos de todos los poductos de la recepcion
    dataModifyProduct: Guarda todos los datos de de todos los poductos de la recepcion
    productosRecepciones: Guarda los datos de los productos de la recepcion que se muestran en la tabla
    disableButton: habilita o deshabilita el boton aceptar
  ******/
  listarProductosOrdenes(){
    this.productosOrdenes= [{}]
  }
  /******
  obtenerProveedores: Obtiene la fecha en formato D/M/YYYY
  Variables:

  ******/
  async obtenerProveedores(){
    const listproveedores = await this.ListarRecepcionesService.obtenerProveedores();
    this.proveedores = this.ListarRecepcionesService.listarproveedores(listproveedores);
  }
  obtenerProveedor(event: any){
    this.proveedorSeleccionado = event.id;
  }

  /******
  obtenerUnidadNegocios: Obtiene la fecha en formato D/M/YYYY
  Variables:

  ******/
  async obtenerUnidadNegocios(){
    const listundNegocios = await this.ListarRecepcionesService.obtenerUndNegocios();
    console.log("listundNegocios", listundNegocios);
    this.undNegocio = this.ListarRecepcionesService.listarUndNegocios(listundNegocios);
  }
  obtenerUnidadNegocio(event: any){
    this.negocioSeleccionado = event.id;
  }

  /******
    obtenerBodegas: Obtiene la fecha en formato D/M/YYYY
    Variables:

    ******/
  async obtenerBodegas(){
    const listbodegas = await this.ListarRecepcionesService.obtenerBodegas();
    this.bodega = this.ListarRecepcionesService.listarBodegas(listbodegas);
  }
  obtenerBodega(event: any){
    this.bodegaSeleccionada = event.id;
  }

  async obtenerLaboratorios(){
    const listbodegas = await this.ListarRecepcionesService.obtenerLaboratorios();
    this.laboratorio = this.ListarRecepcionesService.listarLaboratorios(listbodegas);
  }
  obtenerLaboratorio(event: any){
    this.laboratorioSeleccionado = event.id;
  }

  /******
  inicializarTabla: inicializa los nombres y el width de las columnas de la tabla
  Variables:
    listadoRecepciones: Guarda los datos de los productos de la recepcion que se muestran en la tabla
    keys - column: Contiene el key de todas las columnas de la tabla
    columns - productRecepcionesObj: Array que guarda las propiedades de todas la columnas de la tabla (name, key, width)
  ******/
  inicializarTabla(obj: any, data: any){
    if(data.length > 0){
      var keys = Object.keys(data[0]);
      var columns = [];
      keys.map(column => {
        var width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 120;
        var name = !!(this.ColumnName[column]) ? this.ColumnName[column] : Texto.capitalize(column.replace(/_/g, " "));
        columns.push({prop:column, name:name, width:width});
      })
      obj.columns = columns;
    }
  }

  /******
  resizeTable: Redimensiona el tamaño la tabla
  Variables:
    time: tiempo de espera para ejecutar la accion
  ******/
  resizeTable(time:number){
    setTimeout(()=>window.dispatchEvent(new Event('resize')),time);
  }

  addModalStep(stepper: MatStepper, value: string, event: any){
    if (event.screenX !== 0){
      this.showStep = "temporal";
      (value === "hide") ? stepper.next() : stepper.previous();
      if (value == "hide")
        this.initProductosOrdenes();
      setTimeout(()=>{
        this.showStep = value;
      }, 100);
    }
  }

  async initProductosOrdenes(){
    await this.listarAllProducts();
    this.obtenerLaboratorios();
    this.inicializarTabla(this.allproductsobj, this.allproducts);
    this.resizeTable(600);
  }

  async listarAllProducts(){
    var obj = {
      empresaId: "03",
      terminoBusqueda: this.filtroBusquedaProduct,
      proveedorId: this.proveedorSeleccionado
    };
    const listallProducts = await this.ListarRecepcionesService.obtenerAllProductsOrdenes(obj);
    console.log("listar.........", listallProducts)
    this.allproducts = this.ListarRecepcionesService.listarAllProductsOrdenes(listallProducts);
  }

  async buscadorProductosOrden(event: any, filtro=""){
    if (event.which === 13 || event.which === 1){
      this.filtroBusquedaProduct = (event.which === 13 ) ? event.target.value: filtro;
      await this.listarAllProducts();
      this.inicializarTabla(this.allproductsobj, this.allproducts);
      this.resizeTable(600);
    }
  }

}
