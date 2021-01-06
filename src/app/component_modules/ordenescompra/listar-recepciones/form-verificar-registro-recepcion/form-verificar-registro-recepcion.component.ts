import { Component, OnInit, Inject } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { ListarRecepcionesComponent } from '../listar-recepciones.component';
import { ListarRecepcionesService } from '../../../../services/ordenescompra/listar-recepciones/listar-recepciones.service';
import { WsLoginService } from '../../../../services/user/ws-login.service';
import {FormBuilder, FormGroup, FormControl, Validators} from '@angular/forms';
import { ColumnMode } from '../../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../../helpers_g/texto';


@Component({
  selector: 'app-form-verificar-registro-recepcion',
  templateUrl: './form-verificar-registro-recepcion.component.html',
  styleUrls: ['./form-verificar-registro-recepcion.component.scss']
})
export class FormVerificarRegistroRecepcionComponent implements OnInit {

  opened_:  boolean;
  disableButton : boolean = false;

  productosRecepciones : any[] = [];
  ColumnWidth = {};
  ColumnName = {};

  empresas = [
    { name:"FARMACIAS DUANA", id:"1" },
    { name:"COSMITET LTDA", id:"2" },
    { name:"DUANA & CIA LTDA", id:"3" },
    { name:"FARMACIA DUANA NORTE", id:"4" },
    { name:"BOD BQUILLA DUANA", id:"5" },
    { name:"BODEGA VIRTUAL DUANA", id:"6" }
  ];

  constructor(
    public dialogRef: MatDialogRef<ListarRecepcionesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private WsLoginService:WsLoginService, 
    private ListarRecepcionesService:ListarRecepcionesService, 
    public dialog: MatDialog,
    private _formBuilder: FormBuilder
  ) {
    this.transportadora = (data.obj.Transportador) ? data.obj.Transportador : '';
    this.guiaId = (data.obj.No_Guia) ? data.obj.No_Guia : '';
    this.noCajas = (data.obj.Cajas) ? data.obj.Cajas : '';
    this.noNeveras = (data.obj.Neveras) ? data.obj.Neveras : '';
    this.fecha = (data.obj.F_Registro) ? data.obj.F_Registro : '';
    this.novedad = (data.obj.Novedad) ? data.obj.Novedad : '';
    this.ordenCompraId = (data.obj.Orden_Compra) ? data.obj.Orden_Compra : '';
    this.temperatura = (data.datasVerify.temperatura) ? data.datasVerify.temperatura : '';
    this.proveedor = (data.datasVerify.proveedor) ? data.datasVerify.proveedor : '';
    this.facturaId = (data.datasVerify.facturaId) ? data.datasVerify.facturaId : '';
    this.recepcionId = (data.datasVerify.recepcionId) ? data.datasVerify.recepcionId : '';
    this.estado = (data.obj.Estado) ? data.obj.Estado : '';
    this.check_M = (data.datasVerify.dispositivosUd == '1') ? false : true;
    this.check_D = (data.datasVerify.dispositivosUd == '0') ? false : true;

    console.log("impimir", data);

   }
  
  estado = "";
  transportadora = "";
  guiaId = "";
  noCajas : Number;
  noNeveras : Number;
  fecha = "";
  novedad = "";
  ordenCompraId = "";
  temperatura : Number;
  proveedor = "";
  facturaId = "";
  recepcionId = "";
  disabled = true;
  novedades = [];
  novedadSeleccionado = "";
  cantidadPendienteTotal = 0;
  ValueRecibido = 0;

  check_M : boolean;
  check_D : boolean;
  firstFormGroup: FormGroup;
  scrollH:boolean = false;

  onNoClick(): void {
    this.dialogRef.close();
  }

  subscribeOpenedMenu(){
    this.WsLoginService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
      this.resizeTable(600);
    })
  }

  async listarRecepciones(){
    const productoslistRecepciones = await this.ListarRecepcionesService.listarProductosRecepciones(this.recepcionId, this.ordenCompraId);
    this.productosRecepciones = this.ListarRecepcionesService.listarProuctosRecepcionesData(productoslistRecepciones);
    if(this.estado !== "Activa"){
      this.disableButton = true;
    }
  }
  
  async ngOnInit(){
    this.firstFormGroup = this._formBuilder.group({
      //['', Validators.required]
      firstName: new FormControl({ value: this.transportadora, disabled: this.disabled }),
      firstName1: new FormControl({ value: this.guiaId, disabled: this.disabled  }),
      firstName2: new FormControl({ value: this.ordenCompraId, disabled:this.disabled  }),
      firstName3: new FormControl({ value: this.facturaId, disabled: this.disabled  }),
      firstName4: new FormControl({ value: this.noCajas, disabled: this.disabled  }),
      firstName5: new FormControl({ value: this.noNeveras, disabled: this.disabled  }),
      firstName6: new FormControl({ value: this.temperatura, disabled: this.disabled  }),
      firstName7: new FormControl({ value: this.proveedor, disabled: this.disabled  }),
      firstName8: new FormControl({ value: this.novedad, disabled: this.disabled  }),
      firstName9: new FormControl({ value: this.fecha, disabled: this.disabled  }),
    });
    this.subscribeOpenedMenu();
    await this.listarRecepciones();
    //this.listadoOrdenes = this.listadoAutorizaciones;
    this.subscribeOpenedMenu();
    this.inicializarTabla(this.recepcionesObj, this.productosRecepciones);
    this.resizeTable(600);
    this.obtenerNovedades();
  }

  recepcionesObj = { columns : [], allColumns : [] };
  ColumnMode = ColumnMode;
  administrarColumnasRecepciones = { width_tabla : "100%", display_menu : "none" };

  inicializarTabla(objColumns, data){
    objColumns.columns = this.obtenercolumns(data);
    objColumns.allColumns = this.obtenercolumns(data);
  }

  obtenercolumns(data){
    if(data.length > 0){
      var keys = Object.keys(data[0]);
      var columns = [];
      keys.map(column => {
        var width = !!(this.ColumnWidth[column]) ? this.ColumnWidth[column] : 150;
        var name = !!(this.ColumnName[column]) ? this.ColumnName[column] : Texto.capitalize(column.replace(/_/g, " "));
        columns.push({prop:column, name:name, width:width});
      })
      return columns
    }
    return [];
  }

  resizeTable(time:number){
    setTimeout(()=>window.dispatchEvent(new Event('resize')),time);
  }

  async obtenerNovedades(){
    const listproveedores = await this.ListarRecepcionesService.obtenerNovedades();
    this.novedades = this.ListarRecepcionesService.listarnovedades(listproveedores);
  }
  obtenerNovedad(event){
    //event trae todo el objeto seleccionado, no solo el id
    console.log("valor........", event);
    this.novedadSeleccionado = event.id;
  }

  async modificarProductoRecepcion(col: any){
    var cantidadRecibida = (<HTMLInputElement>document.getElementById("recibido"+col.codigo_producto)).value;
    if (cantidadRecibida > '0'){
      var datasAdicionales = {
        novedades: this.novedadSeleccionado,
        recepcionId: this.recepcionId,
        cantidadRecibida: cantidadRecibida
      };
      const productoModificado = await this.ListarRecepcionesService.modificarProductoRecepcion(col, datasAdicionales);
      this.cantidadPendienteTotal = productoModificado.payload[0].cantidad_pendiente;
      (<HTMLInputElement>document.getElementById("pendiente"+col.codigo_producto)).innerHTML = this.cantidadPendienteTotal.toString();
    }
  }

  async finalizarProductoRecepcion(){
    var cantidadRecibida = '0';
    for(var data of this.productosRecepciones){
      if ((<HTMLInputElement>document.getElementById("recibido"+data.codigo_producto)).value > '0'){
        cantidadRecibida = (<HTMLInputElement>document.getElementById("recibido"+data.codigo_producto)).value;
        break;
      }
    }
    if (cantidadRecibida > '0'){
      const finalizarRecepcion = await this.ListarRecepcionesService.finalizarProductoRecepcion(this.recepcionId, this.cantidadPendienteTotal, this.ordenCompraId);
      const data = {
        status: true,
        guiaId: this.guiaId
      };
      this.dialogRef.close(data);
    }
  }

}
