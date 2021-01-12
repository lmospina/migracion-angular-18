import { Component, OnInit, Inject } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { ListarRecepcionesComponent } from '../listar-recepciones.component';
import { ListarRecepcionesService } from '../../../../services/ordenescompra/listar-recepciones/listar-recepciones.service';
import {FormBuilder, FormGroup, FormControl} from '@angular/forms';
import { ColumnMode } from '../../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../../helpers_g/texto';


@Component({
  selector: 'app-form-verificar-registro-recepcion',
  templateUrl: './form-verificar-registro-recepcion.component.html',
  styleUrls: ['./form-verificar-registro-recepcion.component.scss']
})

export class FormVerificarRegistroRecepcionComponent implements OnInit {

  disableButton : boolean = false;
  productosRecepciones : any[] = [];
  ColumnWidth = {descripcion: 300};
  ColumnName = {};
  estado = "";
  transportadora = "";
  guiaId = "";
  noCajas : number;
  noNeveras : number;
  fecha = "";
  novedad = "";
  ordenCompraId = "";
  temperatura : number;
  proveedor = "";
  facturaId = "";
  recepcionId = "";
  novedades = [];
  novedadSeleccionado = "";
  cantidadPendienteTotal = 0;
  dataModifyProduct : any[] = [];
  check_M : boolean;
  check_D : boolean;
  firstFormGroup: FormGroup;
  scrollH:boolean = false;
  productRecepcionesObj = {columns : []};
  ColumnMode = ColumnMode;
  administrarColumnasProductsRecepciones = { width_tabla : "100%", display_menu : "none" };

  constructor(
    public dialogRef: MatDialogRef<ListarRecepcionesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any, 
    private ListarRecepcionesService:ListarRecepcionesService, 
    public dialog: MatDialog,
    private _formBuilder: FormBuilder) 
    {
      this.transportadora = (data.obj.Transportador) ? data.obj.Transportador : '';
      this.guiaId = (data.obj.No_Guia) ? data.obj.No_Guia : '';
      this.noCajas = (data.obj.Cajas) ? data.obj.Cajas : '';
      this.noNeveras = (data.obj.Neveras) ? data.obj.Neveras : '';
      this.fecha = (data.obj.F_Registro) ? data.obj.F_Registro : '';
      this.novedad = (data.obj.Novedad) ? data.obj.Novedad : '';
      this.ordenCompraId = (data.obj.Orden_Compra) ? data.obj.Orden_Compra : '';
      this.temperatura = (data.obj.temperatura) ? data.obj.temperatura : '';
      this.proveedor = (data.obj.proveedor) ? data.obj.proveedor : '';
      this.facturaId = (data.obj.facturaId) ? data.obj.facturaId : '';
      this.recepcionId = (data.obj.recepcionId) ? data.obj.recepcionId : '';
      this.estado = (data.obj.Estado) ? data.obj.Estado : '';
      this.check_M = (data.obj.dispositivosUd == '1') ? false : true;
      this.check_D = (data.obj.dispositivosUd == '0') ? false : true;
    }

  async ngOnInit(){
    this.firstFormGroup = this._formBuilder.group({
      transportadora: new FormControl({ value: this.transportadora, disabled: true }),
      guiaId: new FormControl({ value: this.guiaId, disabled: true }),
      ordenId: new FormControl({ value: this.ordenCompraId, disabled: true }),
      facturaId: new FormControl({ value: this.facturaId, disabled: true }),
      cajasId: new FormControl({ value: this.noCajas, disabled: true }),
      neverasId: new FormControl({ value: this.noNeveras, disabled: true }),
      temperatura: new FormControl({ value: this.temperatura, disabled: true }),
      poveedor: new FormControl({ value: this.proveedor, disabled: true }),
      novedad: new FormControl({ value: this.novedad, disabled: true }),
      fechaIngreso: new FormControl({ value: this.fecha, disabled: true }),
    });
    await this.listarProductosRecepciones();
    this.inicializarTabla();
    this.resizeTable(600);
    this.obtenerNovedades();
  }

  /******
  listarProductosRecepciones: finaliza la verificacion de la recepcion
  Variables:
    productoslistRecepciones: Guarda todos los datos de todos los poductos de la recepcion
    dataModifyProduct: Guarda todos los datos de de todos los poductos de la recepcion
    productosRecepciones: Guarda los datos de los productos de la recepcion que se muestran en la tabla
    disableButton: habilita o deshabilita el boton aceptar
  ******/
  async listarProductosRecepciones(){
    var obj = {
      recepcionId: this.recepcionId,
      ordenCompraId: this.ordenCompraId
    };
    const productoslistRecepciones = await this.ListarRecepcionesService.obtenerProductosRecepciones(obj);
    if (!productoslistRecepciones.error){
      for(var data of productoslistRecepciones.payload.rows){
        this.dataModifyProduct.push({
          codigoProduct: data.codigo_producto,
          cantidad: data.cantidad_solicitada,
        });
      }
    }
    this.productosRecepciones = this.ListarRecepcionesService.listarProuctosRecepcionesData(productoslistRecepciones);
    this.disableButton = (this.estado !== 'Activa') ? true : this.disableButton
  }

  /******
  inicializarTabla: inicializa los nombres y el width de las columnas de la tabla
  Variables:
    listadoRecepciones: Guarda los datos de los productos de la recepcion que se muestran en la tabla
    keys - column: Contiene el key de todas las columnas de la tabla
    columns - productRecepcionesObj: Array que guarda las propiedades de todas la columnas de la tabla (name, key, width)
  ******/
  inicializarTabla(){
    if(this.productosRecepciones.length > 0){
      var keys = Object.keys(this.productosRecepciones[0]);
      var columns = [];
      keys.map(column => {
        var width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 120;
        var name = !!(this.ColumnName[column]) ? this.ColumnName[column] : Texto.capitalize(column.replace(/_/g, " "));
        columns.push({prop:column, name:name, width:width});
      })
      this.productRecepcionesObj.columns = columns;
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

  /******
  obtenerNovedades: Obtiene la lista de novedades
  Variables:
    listNovedades: Guarda todos los datos de las novedades
    novedades: Guarda los datos de las novedades que se muestran en la tabla
  ******/
  async obtenerNovedades(){
    const listNovedades = await this.ListarRecepcionesService.obtenerNovedades();
    this.novedades = this.ListarRecepcionesService.listarnovedades(listNovedades);
  }

  /******
  obtenerNovedades: Obtiene la novedad seleccionada por el usuario
  Variables:
    novedadSeleccionado: Guarda el id de la novedad seleccionada
  ******/
  obtenerNovedad(event: any){
    this.novedadSeleccionado = event.id;
  }

  /******
  modificarProductoRecepcion: Actualiza y modifica valores de un producto de recepcion
  Variables:
    cantidadRecibida: Guarda la cantidad recibida escrita por el usuario
    cantidadPendienteTotal: Guarda la cantidad pendiente segun la cantidad recibidad dada por el usuario
  ******/
  async modificarProductoRecepcion(index: number){
    var cantidadRecibida = (<HTMLInputElement>document.getElementById("recibido_"+index)).value;
    if (cantidadRecibida > '0'){
      var data = {
        novedad: this.novedadSeleccionado,
        recepcionId: this.recepcionId,
        codigo_producto: this.dataModifyProduct[index].codigoProduct,
        cantidadRecibida: cantidadRecibida,
        cantidadPendiente: this.dataModifyProduct[index].cantidad
      };
      const productoModificado = await this.ListarRecepcionesService.modificarProductoRecepcion(data);
      this.cantidadPendienteTotal = productoModificado.payload[0].cantidad_pendiente;
      (<HTMLInputElement>document.getElementById("pendiente_"+index)).innerHTML = this.cantidadPendienteTotal.toString();
    }
  }

  /******
  finalizarVerifyRecepcion: Finaliza la verificacion de la recepcion y cambia su estado
  Variables:
    cantidadRecibida: Guarda la cantidad recibida escrita por el usuario
  ******/
  async finalizarVerifyRecepcion(){
    var cantidadRecibida = '0';
    var index = 0;
    for(var data of this.productosRecepciones){
      if ((<HTMLInputElement>document.getElementById("recibido_"+index)).value > '0'){
        cantidadRecibida = (<HTMLInputElement>document.getElementById("recibido_"+index)).value;
        break;
      }
      index++;
    }
    if (cantidadRecibida > '0'){
      var obj = {
        recepcionId: this.recepcionId,
        cantidadPendiente: this.cantidadPendienteTotal,
        ordenCompraId: this.ordenCompraId
      };
      await this.ListarRecepcionesService.finalizarVerifyRecepcion(obj);
      this.dialogRef.close({status: true, guiaId: this.guiaId});
    }
  }

}
