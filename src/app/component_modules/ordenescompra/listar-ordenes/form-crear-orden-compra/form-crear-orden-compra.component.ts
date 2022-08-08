import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ListarOrdenesComponent } from '../listar-ordenes.component';
import { OrdenesCompraService } from '../../../../services/ordenescompra/ordenesCompra.service';
import { ColumnMode } from '../../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../../helpers_g/texto';
import { MatStepper } from '@angular/material/stepper';
import { FormDetalleProducto } from './form-detalle-producto/form-detalle-producto.component';
import { formatDate } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-form-crear-orden-compra',
  templateUrl: './form-crear-orden-compra.component.html',
  styleUrls: ['./form-crear-orden-compra.component.scss']
})

export class FormCrearOrdenCompraComponent implements OnInit {

  scrollH : boolean = false;
  proveedores : any[] = [];
  undNegocio: any[] = [];
  bodega: any[] = [];
  productosOrdenes : any[] = [];
  allproducts : any[] = [];
  productoDetalle : any [] = [];
  laboratorio : any[] = [];
  subtotal: number = 0.000;
  iva: number = 0.000;
  total: number = 0.000;
  miSnackBar : any;
  editing = {};
  hidden: boolean = false;
  codigoProducto: string = "";
  codigoOrdenCompra = "0";
  observacion = "";
  observacion1 = "";
  _width = "100%";
  proveedorSeleccionado = "";
  negocioSeleccionado = "";
  bodegaSeleccionada = "";
  tipoBodegaSeleccionada = "";
  laboratorioSeleccionado = "";
  productordenesObj = {columns : []};
  allproductsobj = {columns : []};
  ColumnWidth = {descripcion_producto: 300, opciones: 200};
  ColumnName = {};
  ColumnMode = ColumnMode;
  administrarColumnasProductsOrdenes = { width_tabla : "100%", display_menu : "none" };
  placeholderBuscadores = "Filtrar productos";
  placeholderBuscarProducts = "Buscar";
  showStep = "show";
  filtroBusquedaProduct : string = "";
  filtroProductOrden : string;
  disableButton : boolean = true;
  metodoBodega = {get: "OrdenesCompraService.obtenerBodegas", list: "OrdenesCompraService.listarBodegas"};
  metodoProvedor = {get: "OrdenesCompraService.obtenerProveedores", list: "OrdenesCompraService.listarproveedores"};
  metodoLaboratorio = {get: "OrdenesCompraService.obtenerLaboratorios", list: "OrdenesCompraService.listarLaboratorios"};
  metodoProductos = {get: "OrdenesCompraService.obteneProductOrdenes", list: "OrdenesCompraService.listaProductOrdenes"};
  datosSeleccionados: any = null;
  tipoBusquedaSeleccionada = "1";
  tiposBusqueda = [
    { viewValue:"Codigo/Descripcion", value:"1", placeholder:"Codigo/Descripcion" },
    { viewValue:"Molecula", value:"2", placeholder:"Molecula" }
  ];

  productosSeleccionados : any[] = [];

  constructor(
    public dialogRef: MatDialogRef<ListarOrdenesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private OrdenesCompraService:OrdenesCompraService,
    private _snackBar: MatSnackBar,
    public dialog: MatDialog)  { }

  ngOnInit(){
    this.listarDetalleOrdenCompra()
    this.inicializarTabla(this.productordenesObj, this.productosOrdenes);
    this.resizeTable(600);
    this.obtenerUnidadNegocios();
    this.obtenerLaboratorios("");
  }

  obtenerProveedor(event: any){
    this.proveedorSeleccionado = event.id;
    this.validarDatos(event);
  }
  obtenerUnidadNegocio(event: any){
    this.negocioSeleccionado = event.id;
    this.validarDatos(event);
  }
  obtenerBodega(event: any, ){
    this.bodegaSeleccionada = event.id;
    this.tipoBodegaSeleccionada = event.tipoIdTercero;
  }

  removerBodega(){

  }

  obtenerLaboratorio(event: any){
    this.laboratorioSeleccionado = event.id;
    this.initProductosOrdenes();
  }
  obtenerObservacion(event: any){
    this.observacion = event;
    this.validarDatos(event);
  }

  obtenerTipoBusqueda($event){
    //event trae todo el objeto seleccionado, no solo el id
    this.tipoBusquedaSeleccionada = $event;
  }

  validarDatos(event){
    //this.disableButton = (this.negocioSeleccionado !== "" && this.proveedorSeleccionado !== "" && this.observacion !== "" && this.observacion1 !== "") ? true : false;
    this.disableButton = (this.negocioSeleccionado !== "" && this.proveedorSeleccionado !== "" && this.observacion !== "" ) ? false : true;
  }

  async obtenerUnidadNegocios(){
    const listundNegocios = await this.OrdenesCompraService.obtenerUndNegocios();
    this.undNegocio = this.OrdenesCompraService.listarUndNegocios(listundNegocios);
  }

  async obtenerLaboratorios(event){
    const listLaboratorio = await this.OrdenesCompraService.obtenerLaboratorios(event);
    this.laboratorio = this.OrdenesCompraService.listarLaboratorios(listLaboratorio);
  }

  inicializarTabla(obj: any, data: any){
    if(data.length > 0){
      var keys = Object.keys(data[0]);
      var columns = [];
      var width = '';
      keys.map(column => {
        //var width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 120;
        if (column == 'codigo_producto') {
          width = '200';
        }if (column == 'descripcion_producto') {
          width = '838';
        }if (column == 'ultima_compra') {
          width = '170';
        }if (column == 'cantidad') {
          width = '150';
        }if (column == 'opciones') {
          width = '82';
        }
        var name = !!(this.ColumnName[column]) ? this.ColumnName[column] : Texto.capitalize(column.replace(/_/g, " "));
        columns.push({prop:column, name:name, width:width});
      })
      columns.pop();columns.pop();columns.pop();columns.pop();
      obj.columns = columns;
    }
  }

  inicializarTablaProductos(obj: any, data: any){

    if(data.length > 0){
      var keys = Object.keys(data[0]);
      var columns = [];
      var width = '';
      keys.map(column => {
        // var width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 120;
        if (column == 'codigo_producto') {
          width = '130';
        }if (column == 'descripcion_producto') {
          width = '575';
        }if (column == 'politicas') {
          width = '120';
        }if (column == 'cantidad_solicitada') {
          width = '150';
        }if (column == 'cantidad_pendiente') {
          width = '150';
        }if (column == 'iva') {
          width = '100';
        }if (column == 'ultima_compra') {
          width = '120';
        }if (column == 'opciones') {
          width = '98';
        }

        var name = !!(this.ColumnName[column]) ? this.ColumnName[column] : Texto.capitalize(column.replace(/_/g, " "));
        columns.push({prop:column, name:name, width:width});
      })
      columns.pop();columns.pop();columns.pop();columns.pop();columns.pop();columns.pop();columns.pop();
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

  async initProductoDetalle(){
    await this.listarAllProducts();
    this.inicializarTabla(this.allproductsobj, this.allproducts);
    this.resizeTable(600);
  }

  async listarAllProducts(){
    var obj = {
      empresaId: JSON.parse(localStorage.getItem("usuario") || '{}').rol.empresa_id.toString(),
      tipoBusqueda: this.tipoBusquedaSeleccionada,
      terminoBusqueda: this.filtroBusquedaProduct,
      proveedorId: this.proveedorSeleccionado,
      laboratorioId: this.laboratorioSeleccionado
    };

    const listallProducts = await this.OrdenesCompraService.obtenerAllProductsOrdenes(obj);
    this.allproducts = this.OrdenesCompraService.listarAllProductsOrdenes(listallProducts);
  }

  async buscadorProductosOrden(event: any, filtro: any){
    if (event.which === 13 || event.which === 1){
      this.filtroBusquedaProduct = (event.which === 13 || event.which === 1) ? event.target.value: filtro;
      await this.initProductosOrdenes();
    }
  }

  //Funcion la cual actualiza el los datos de ciertos campos con lo que se digite
  updateValue(event, cell, rowIndex) {
    this.editing[rowIndex + '-' + cell] = false;
    this.allproducts[rowIndex][cell] = event.target.value;
    this.allproducts = [...this.allproducts];
    console.log('UPDATED!', this.allproducts[rowIndex][cell]);
  }

  updateValueProductos(event, cell, rowIndex){
    this.editing[rowIndex + '-' + cell] = false;
    this.productosOrdenes[rowIndex][cell] = event.target.value;
    this.productosOrdenes = [...this.productosOrdenes];
    console.log('UPDATED!', this.productosOrdenes[rowIndex][cell]);
  }

  hiddenValue(obj){
    this.hidden = obj;
  }

  //Obtiene la informacion de detalle de un producto y la envia a ventana de detalle
  async formularioDetalleProducto(codProducto, rowIndex, event){

    if (event.pointerType == 'mouse') {
      this.codigoProducto = codProducto.codigo_producto;

      var obj = {
        empresaId: JSON.parse(localStorage.getItem("usuario") || '{}').rol.empresa_id.toString(),
        terminoBusqueda: this.codigoProducto,
        proveedorId: this.proveedorSeleccionado,
        laboratorioId: this.laboratorioSeleccionado
      }
      const detalleProducto = await this.OrdenesCompraService.obteneProductOrdenes(obj);
      this.productoDetalle = this.OrdenesCompraService.listaProductOrdenes(detalleProducto);

      const dialogRef = this.dialog.open(FormDetalleProducto, {data: this.productoDetalle[0]});
      dialogRef.afterClosed().subscribe(result => {
        if (result !== undefined) {
          this.editing[rowIndex + '-' + 'cantidad'] = false;
          this.allproducts[rowIndex]['cantidad'] = result.cantidad;
          this.allproducts = [...this.allproducts];
          this.editing[rowIndex + '-' + 'ultima_compra'] = false;
          this.allproducts[rowIndex]['ultima_compra'] = result.ultima_compra;
          this.allproducts = [...this.allproducts];
        }
      });
    }
  }

  //Inserta orden de compra y detalle sobre esta orden
  async insertarOrdenCompra(rowIndex, producto){

    this.codigoProducto = producto.codigo_producto;
    var cantidad = producto.cantidad;
    var valor = producto.ultima_compra;
    var iva = producto.iva;

    if (this.codigoOrdenCompra == "0") {
      if (producto.cantidad > 0) {
        var obj = {
          codigoProveedorId: this.proveedorSeleccionado,
          empresaId: JSON.parse(localStorage.getItem("usuario")  || '{}').rol.empresa_id.toString(),
          fechaOrden: formatDate(new Date(), "yyyy/MM/dd", "en"),
          usuarioId: JSON.parse(localStorage.getItem("usuario")  || '{}').rol.usuario_id,
          estado: "1",
          negocioSeleccionado: this.negocioSeleccionado,
          observacion: this.observacion,
          // empresaIdPedido: "03",
          empresaIdPedido: JSON.parse(localStorage.getItem("data")  || '{}').empresa_id,
          centroUtilidadPedido: JSON.parse(localStorage.getItem("data")  || '{}').centro_utilidad_id,
          // bodegaPedido: "03",
          bodegaPedido: JSON.parse(localStorage.getItem("data") || '{}').bodega_id,
          terceroId: this.bodegaSeleccionada,
          tipoTerceroId: this.tipoBodegaSeleccionada
        }
        console.log("insertarOrdenCompra -------------------- ",JSON.parse(localStorage.getItem("data") || '{}'));

        // const insertOrdenCompra = await this.OrdenesCompraService.insertarOrdenCompra(obj)
        // var listOrdenCompra = this.OrdenesCompraService.insertarOrdenCompraDetalle(insertOrdenCompra)
        // this.codigoOrdenCompra = listOrdenCompra[0].orden_pedido_id;

        // if (this.codigoOrdenCompra != "") {
        //   this.miSnackBar = this._snackBar.open(" Orden de compra registrada correctamente ","Cerrar",{
        //     duration: 3000,
        //     horizontalPosition: "center",
        //     verticalPosition: "top"})
        // }
        // this.insertarProductoOrdenC(this.codigoOrdenCompra, this.codigoProducto, cantidad, valor, iva);
        this.eliminarFilaSeleccionada(rowIndex);
      }else{
        this.miSnackBar = this._snackBar.open(" Debe ingresar una cantidad valida ","Cerrar",{
          duration: 3000,
          horizontalPosition: "center",
          verticalPosition: "top"
        })
      }
    }else{
      // this.insertarProductoOrdenC(this.codigoOrdenCompra, this.codigoProducto, cantidad, valor, iva);
      this.eliminarFilaSeleccionada(rowIndex);
    }

  }

  async insertarProductoOrdenC(codigoOrdenCompra, codigoProducto, cantidad, valor, iva) {

    var obj = {
      ordenPedidoId: codigoOrdenCompra,
      productoId: codigoProducto,
      cantidad: cantidad,
      valor: valor,
      iva: iva
    }

    const insertProductoOrdenC = await this.OrdenesCompraService.insertarProductoOrdenC(obj)
    var listProductoOrdenC = this.OrdenesCompraService.insertarProductoOrdenCompra(insertProductoOrdenC)

    this.miSnackBar.afterDismissed().subscribe(() => {
      this._snackBar.open(" Producto registrado correctamente ", "Cerrar",{
        duration: 3000,
        horizontalPosition: "center",
        verticalPosition: "top"
      })
    });
  }

  async listarDetalleOrdenCompra(){
    var obj = {
      numeroOrden: this.codigoOrdenCompra
    };
    const dataListDetalleOrdenCompra = await this.OrdenesCompraService.obtenerDetalleOrdenCompra(obj);
    this.productosOrdenes = this.OrdenesCompraService.listaDetalleOrdenCompra(dataListDetalleOrdenCompra);

    if (this.productosOrdenes.length >= 1) {
      this.calculoPantallaOrdenCompra();
      this.inicializarTablaProductos(this.productordenesObj, this.productosOrdenes)
    }
  }

  calculoPantallaOrdenCompra(){
    this.subtotal = 0;
    this.iva = 0;
    this.total = 0;

    if (this.productosOrdenes.length > 1) {
      for (let index = 0; index < this.productosOrdenes.length; index++) {
        let subtotal = Number(this.productosOrdenes[index].subtotal);
        this.subtotal = subtotal + this.subtotal

        let iva = Number(this.productosOrdenes[index].valor_iva);
        this.iva = iva + this.iva

        let total = Number(this.productosOrdenes[index].total)
        this.total = total + this.total
      }
    }else{
      this.subtotal = this.productosOrdenes[0].subtotal
      this.iva = this.productosOrdenes[0].valor_iva
      this.total = this.productosOrdenes[0].total
    }
    this.subtotal = Math.round((this.subtotal + Number.EPSILON) * 100) / 100;
    this.iva = Math.round((this.iva + Number.EPSILON) * 100) / 100;
    this.total = Math.round((this.total + Number.EPSILON) * 100) / 100;
  }


  eliminarFilaSeleccionada(rowIndex) {
    this.allproducts.splice(rowIndex, 1);
    this.allproducts = [...this.allproducts];
  }

  cancelClick(): void {
      this.dialogRef.close();
  }

  aceptClick():void {
      this.dialogRef.close();
  }

  async actulizarProductos(rowIndex){
    let ultimaCompra = this.productosOrdenes[rowIndex].ultima_compra
    let cantidadSolicitada = this.productosOrdenes[rowIndex].cantidad_solicitada

    var obj = {
      itemId: this.productosOrdenes[rowIndex].item_id,
      ordenPedidoId: this.codigoOrdenCompra,
      codigoProducto: this.productosOrdenes[rowIndex].codigo_producto,
      ultimaCompra: ultimaCompra,
      cantidadSolicitada: cantidadSolicitada
    }
    this.miSnackBar = this._snackBar.open(" Modificación realizada ","Cerrar",{
      duration: 3000,
      horizontalPosition: "center",
      verticalPosition: "top",
      panelClass: ["custom_modificar"]})

    const dataActualizarProducto = await this.OrdenesCompraService.updateProductoOrdenCompra(obj)
    this.listarDetalleOrdenCompra();
  }

  async eliminarProductos(rowIndex){
    var data = {
      codigoProducto: this.productosOrdenes[rowIndex].codigo_producto,
      descripcionProducto: this.productosOrdenes[rowIndex].descripcion_producto,
      ordenPedidoId: this.codigoOrdenCompra,
      itemId: this.productosOrdenes[rowIndex].item_id,
    }

    const dialogRef = this.dialog.open(eliminarProducto, {data: data});
      dialogRef.afterClosed().subscribe(result => {
        if (result == "1") {
          this.miSnackBar = this._snackBar.open(" Producto eliminado correctamente ","Cerrar",{
              duration: 3000,
              horizontalPosition: "center",
              verticalPosition: "top",
              panelClass: "custom_eliminar"})
          this.listarDetalleOrdenCompra();
        }
      });
  }
}

//Componente que muestra pantalla de confirmacion al eliminar un producto
@Component({
  selector: 'app-form-crear-orden-compra',
  templateUrl: './form-eliminar-producto.html',
  styleUrls: ['./form-crear-orden-compra.component.scss']
})

export class eliminarProducto implements OnInit {

  codigoProducto: any = "";
  descripcionProducto: any = "";

  constructor(
    public dialogRef: MatDialogRef<eliminarProducto>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private OrdenesCompraService:OrdenesCompraService,) {}

  ngOnInit(){
    this.codigoProducto = this.data.codigoProducto;
    this.descripcionProducto = this.data.descripcionProducto;
  }

  async aceptClick(eliminar) {
      var obj = {
        itemId: this.data.itemId,
        ordenPedidoId: this.data.ordenPedidoId,
        codigoProducto: this.data.codigoProducto
      }
      const dataEliminarProducto = await this.OrdenesCompraService.eliminarProductoOrdenCompra(obj);
      this.dialogRef.close(eliminar);
  }
}
