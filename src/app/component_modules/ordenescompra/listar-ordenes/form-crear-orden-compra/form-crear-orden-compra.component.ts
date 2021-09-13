import { Component, OnInit, Inject } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { ListarOrdenesComponent } from '../listar-ordenes.component';
import { OrdenesCompraService } from '../../../../services/ordenescompra/ordenesCompra.service';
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
  productosOrdenes : any[] = [{}];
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
  metodoBodega = {get: "OrdenesCompraService.obtenerBodegas", list: "OrdenesCompraService.listarBodegas"};
  metodoProvedor = {get: "OrdenesCompraService.obtenerProveedores", list: "OrdenesCompraService.listarproveedores"};
  metodoLaboratorio = {get: "OrdenesCompraService.obtenerLaboratorios", list: "OrdenesCompraService.listarLaboratorios"};

  constructor(
    public dialogRef: MatDialogRef<ListarOrdenesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any, 
    private OrdenesCompraService:OrdenesCompraService, 
    public dialog: MatDialog,
    private _formBuilder: FormBuilder)  { }

  ngOnInit(){
    this.inicializarTabla(this.productordenesObj, this.productosOrdenes);
    this.resizeTable(600);
    this.obtenerUnidadNegocios();
  }
  obtenerProveedor(event: any){
    this.proveedorSeleccionado = event.id;
  }
  obtenerUnidadNegocio(event: any){
    this.negocioSeleccionado = event.id;
    this.validarDatos();
  }
  obtenerBodega(event: any){
    this.bodegaSeleccionada = event.id;
  }
  obtenerLaboratorio(event: any){
    this.laboratorioSeleccionado = event.id;
    console.log("this.laboratorioSeleccionado ", this.laboratorioSeleccionado );
  }
  habilitarBoton(){
    if (this.proveedorSeleccionado !== "" && 
        this.negocioSeleccionado !== "" && 
        this.bodegaSeleccionada !== "" &&
        this.observacion !== "" &&
        this.observacion1 !== ""){
          console.log("HOLA")
    }
  }

  validarDatos(){
    this.disableButton = (this.negocioSeleccionado !== "" && this.proveedorSeleccionado !== "" && this.observacion !== "" && this.observacion1 !== "") ? true : false;
  }

  async obtenerUnidadNegocios(){
    const listundNegocios = await this.OrdenesCompraService.obtenerUndNegocios();
    this.undNegocio = this.OrdenesCompraService.listarUndNegocios(listundNegocios);
  }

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
    this.inicializarTabla(this.allproductsobj, this.allproducts);
    this.resizeTable(600);
  }

  async listarAllProducts(){
    var obj = {
      empresaId: JSON.parse(localStorage.getItem("usuario")).rol.empresa_id.toString(),
      terminoBusqueda: this.filtroBusquedaProduct,
      proveedorId: this.proveedorSeleccionado,
      laboratorioId: this.laboratorioSeleccionado
    };
    const listallProducts = await this.OrdenesCompraService.obtenerAllProductsOrdenes(obj);
    console.log("listar.........", listallProducts)
    this.allproducts = this.OrdenesCompraService.listarAllProductsOrdenes(listallProducts);
  }

  async buscadorProductosOrden(event: any, filtro=""){
    if (event.which === 13 || event.which === 1){
      this.filtroBusquedaProduct = (event.which === 13 ) ? event.target.value: filtro;
      await this.initProductosOrdenes();
    }
  }

}
