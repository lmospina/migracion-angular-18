import { Component, OnInit, AfterViewInit, ElementRef, Inject, ViewChild, Input,NgModule } from '@angular/core';
import { ParametrizacionProductosClientesService } from '../../../services/parametrizacion/parametrizacion-productos-clientes/parametrizacion-productos-clientes.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import  ComunicacionesService  from '../../../services/comunicaciones.service';
import { timeStamp } from 'console';

@Component({
  selector: 'app-creacion-contrato-clientes',
  templateUrl: './creacion-contrato-clientes.component.html',
  styleUrls: ['./creacion-contrato-clientes.component.scss']
})
export class CreacionContratoClientesComponent implements OnInit {

  constructor(
    
    @Inject(MAT_DIALOG_DATA) public data: any,
    private service: ParametrizacionProductosClientesService,
    public dialog: MatDialog,
    private _snackBar: SnackBarService,
    private _snackBarA: MatSnackBar,
    public form: Form,
    private comunicacionesService:ComunicacionesService,
    public tabla: Tabla) { console.log('this.data Inyección', this.data);
     }


    //Variables
    negocioTipo: any = '';
    tipoNegocio: any[] = [];
    ivaa: string = '0';
    autorizacionn: string = '0';
    sincronizaa: string = '0';
    observaciones: any
    condiciones_cliente: any
    porcentajes_insumos: any;
    porcentaje_marcas: any;
    porcentaje_genericos: any;
    dias_plazo: any;
    valor_contrato:any;
    fecha_inicio: any;
    fecha_final: any;
    descripcion_contrato: any;
    vendedor: any;
    vendedores: any[] = [];
    nombre: any;
    direccion: any;
    telefono: any;
    email:any;
    listado: any[] = [];
    isDisabled = true;
    valueTipoBusqueda: any = '0';
    valueTipoContrato: any = '0';
    filtroBusqueda:string = '';

    tipoContrato = [
      { viewValue: "⭢seleccione una opcion", value: "0", placeholder: "⭢seleccione una opcion", disabled: true },
      { viewValue: "Cliente especifico", value: '1', placeholder: "Cliente especifico" },
      { viewValue: "Unidad de negocio", value: '2', placeholder: "Unidad de negocio" },
      { viewValue: "Contrato generico", value: '3', placeholder: "Contrato generico"},
    ];

    tiposBusquedas = [
      { viewValue: "NIT", value: '0', placeholder: "NIT" },
      { viewValue: "CC", value: '1', placeholder: "CC" },
    ];
  
    async buscarContrato(event: any) {
      if (this.form.enterOrNoButton(event.which)) {
        this. buscarTercero();
      }
    }

  ngOnInit(): void {
    this.listarVendedor();
    this.unidadNegocio();
  }

  async buscarTercero(){

    if(this.valueTipoBusqueda == '0'){
      this.valueTipoBusqueda = 'NIT';
    }else if(this.valueTipoBusqueda == '1'){
      this.valueTipoBusqueda = 'CC'
    }

    let obj = {
      tipoBusqueda: this.valueTipoBusqueda,
      terminoBusqueda: this.filtroBusqueda,
      empresa_id: this.data.productos.empresa_id,
    }

    console.log('obj  buscarTercero>>>>>>>>>>><<<<<',obj);
    await this.listarTercero(obj);    
  }

  async unidadNegocio(){
    let tNegocio = await this.service.get('unidadNegocio',{});
    this.tipoNegocio = tNegocio.response
    console.log('this.tipoNegocio <------------------>', this.tipoNegocio);

  }

  async listarTercero(obj) {

    let listarTerceros = await this.service.get('listarTercero', obj)
    if (this._snackBar.valError(listarTerceros)) return;
    this.listado = listarTerceros.response;

    this.listado.map(producto => ({
      nombre_tercero: producto.nombre_tercero,
      direccion: producto.direccion,
      telefono: producto.telefono,
      email: producto.email,
    }))

    console.log('this.listado en listarTercero <--------------->', this.listado);
    

    this.nombre = this.listado[0].nombre_tercero;
    this.direccion =this.listado[0].direccion;
    this.telefono =this.listado[0].telefono;
    this.email =this.listado[0].email;
  }

  async listarVendedor() {
    let vendedores = await this.service.get('listarVendedor', {});
    this.vendedores = vendedores.payload;
    if (this.data.vendedor_id){
      let vendedor = { tipo_id_vendedor: this.data.tipo_id_vendedor, vendedor_id: this.data.vendedor_id, descripcion: this.data.vendedor_nombre}
      this.vendedor = vendedor;
    };
  }

  onChangeToggle(toggleName: string, value: boolean) {
    this[toggleName] = value ? '1' : '0';
  }

  async crearContrato(){ 

    let obj = {
      codigo_unidad_negocio: this.negocioTipo.codigo_unidad_negocio,
      NombreVendedor: this.vendedor.descripcion,
      vendedor_id: this.vendedor.vendedor_id,
      tipo_id_vendedor: this.vendedor.tipo_id_vendedor,
      descripcion_contrato: this.descripcion_contrato,
      fecha_inicio: this.fecha_inicio,
      fecha_final: this.fecha_final,
      valor_contrato: this.valor_contrato,
      dias_plazo: this.dias_plazo,
      porcentaje_genericos: this.porcentaje_genericos,
      porcentaje_marcas: this.porcentaje_marcas,
      porcentajes_insumos: this.porcentajes_insumos,
      condiciones_cliente: this.condiciones_cliente,
      observaciones: this. observaciones,
      ivaa: this.ivaa,
      sincronizaa: this.sincronizaa,
      autorizacionn: this.autorizacionn,
      TipoContrato: this.valueTipoContrato,
      tipo_id_tercero: this.valueTipoBusqueda,
      nombre_tercero: this.nombre,
      direccion_tercero: this.direccion,
      telefono_tercero: this.telefono,
      email_tercero: this.email,
      tercero_id: this.listado[0].tercero_id,
      estado: '0',
      contrato_generico: '1',
    }

    if(obj.TipoContrato = null){
      this._snackBarA.open('Debe ingresar una justificación de al menos 20 caracteres si el precio pactado es menor que el costo de la última compra.', 'Cerrar', {
        duration: 4500,
        verticalPosition: 'top'
      });
    }
  
    console.log('obj crearContrato ------------>', obj);



    let result = await this.service.post('crearContrato', obj);

    if (this._snackBar.valError(result)) return;
    this._snackBar.open('El contrato se ha actualizado correctamente.');
    console.log("Crear Contratoo--------------", obj);
    
  }




  asignar(model: any, event: any) {
    this[model] = event;
}

}
