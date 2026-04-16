import { Component, OnInit, AfterViewInit, ElementRef, Inject, ViewChild, Input, NgModule } from '@angular/core';
import { ParametrizacionProductosClientesService } from '../../../services/parametrizacion/parametrizacion-productos-clientes/parametrizacion-productos-clientes.service';
import { MatSnackBar } from '@angular/material/snack-bar'; //Angular 15
//import { MatLegacySnackBar as MatSnackBar } from '@angular/material/legacy-snack-bar';    //Angular 14
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { DatatableComponent } from '@swimlane/ngx-datatable';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import ComunicacionesService from '../../../services/comunicaciones.service';
import { timeStamp } from 'console';

@Component({
  selector: 'app-creacion-contrato-clientes',
  templateUrl: './creacion-contrato-clientes.component.html',
  styleUrls: ['./creacion-contrato-clientes.component.scss']
})
export class CreacionContratoClientesComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<CreacionContratoClientesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private service: ParametrizacionProductosClientesService,
    public dialog: MatDialog,
    private _snackBar: SnackBarService,
    private _snackBarA: MatSnackBar,
    public form: Form,
    private comunicacionesService: ComunicacionesService,
    public tabla: Tabla) {
      console.log('this.data Inyección', this.data);
  }


  //Variables
  showErrors: boolean = false;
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
  valor_contrato: any;
  fecha_inicio: any;
  fecha_final: any;
  descripcion_contrato: any;
  vendedor: any;
  vendedores: any[] = [];
  nombre: any;
  direccion: any;
  telefono: any;
  email: any;
  listado: any[] = [];
  estadoVerificar: any[] = [];
  estado: any;
  isDisabled = true;
  valueTipoBusqueda: any = '0';
  valueTipoContrato: any = '0';
  filtroBusqueda: string = '';

  tipoContrato = [
    { viewValue: "⭢seleccione una opcion", value: "0", placeholder: "⭢seleccione una opcion", disabled: true },
    { viewValue: "Cliente especifico", value: '1', placeholder: "Cliente especifico" },
    { viewValue: "Unidad de negocio", value: '2', placeholder: "Unidad de negocio" },
    { viewValue: "Contrato generico", value: '3', placeholder: "Contrato generico" },
  ];

  tiposBusquedas = [
    { viewValue: "NIT", value: '0', placeholder: "NIT" },
    { viewValue: "CC", value: '1', placeholder: "CC" },
  ];

  async buscarContrato(event: any) {
    if (this.form.enterOrNoButton(event.which)) {
      this.buscarTercero();
    }
  }

  ngOnInit(): void {
    this.listarVendedor();
    this.unidadNegocio();
  }

  async buscarTercero() {

    if (this.valueTipoBusqueda == '0') {
      this.valueTipoBusqueda = 'NIT';
    } else if (this.valueTipoBusqueda == '1') {
      this.valueTipoBusqueda = 'CC'
    }

    let obj = {
      tipoBusqueda: this.valueTipoBusqueda,
      terminoBusqueda: this.filtroBusqueda,
      empresa_id: this.data.productos.empresa_id,
    }

    // console.log('obj  buscarTercero>>>>>>>>>>><<<<<',obj);
    await this.listarTercero(obj);
    await this.verificarEstado(obj);
  }

  async unidadNegocio() {
    let tNegocio = await this.service.get('unidadNegocio', {});
    this.tipoNegocio = tNegocio.response
    // console.log('this.tipoNegocio <------------------>', this.tipoNegocio);

  }

  async verificarEstado(obj) {

    let definirEstado = await this.service.get('verificarEstado', obj);
    if (this._snackBar.valError(definirEstado)) return;
    this.estadoVerificar = definirEstado.response;

    // console.log('this.estadoVerificar >>>>>>>>>>>>>>>>>>>>>>>>', this.estadoVerificar);

    if (this.estadoVerificar.length > 0) {
      this.estado = '0';

    } else {
      this.estado = '1';
    }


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

    // console.log('this.listado en listarTercero <--------------->', this.listado);


    this.nombre = this.listado[0].nombre_tercero;
    this.direccion = this.listado[0].direccion;
    this.telefono = this.listado[0].telefono;
    this.email = this.listado[0].email;

    await this.verificarEstado(obj);
  }

  async listarVendedor() {
    let vendedores = await this.service.get('listarVendedor', {});
    this.vendedores = vendedores.payload;
    if (this.data.vendedor_id) {
      let vendedor = { tipo_id_vendedor: this.data.tipo_id_vendedor, vendedor_id: this.data.vendedor_id, descripcion: this.data.vendedor_nombre }
      this.vendedor = vendedor;
    };
  }

  onChangeToggle(toggleName: string, value: boolean) {
    this[toggleName] = value ? '1' : '0';
  }

  async crearContrato() {
    this.showErrors = true;  // Activa la visualización de los bordes rojos

    // console.log('!this.valueTipoBusqueda en - - - - -', this.valueTipoBusqueda);
    // console.log('!this.vendedores en crearContrato - - - - -', this.vendedores);


    // Verificar si los campos requeridos están vacíos
    if (!this.descripcion_contrato || !this.fecha_inicio || !this.fecha_final || !this.valor_contrato ||
      !this.dias_plazo || !this.porcentaje_genericos || !this.porcentaje_marcas || !this.porcentajes_insumos ||
      !this.condiciones_cliente || !this.nombre || !this.direccion || !this.telefono || !this.email ||
      !this.valueTipoContrato || !this.valueTipoBusqueda || !this.vendedores) {

      this._snackBarA.open('Por favor complete todos los campos requeridos.', 'Cerrar', {
        duration: 4500,
        verticalPosition: 'top'
      });
      return; // Detiene la ejecución si faltan campos obligatorios
    }

    // Verificar si la fecha_final es menor que fecha_inicio
    if (new Date(this.fecha_final) < new Date(this.fecha_inicio)) {
      this._snackBarA.open('La fecha final no puede ser menor que la fecha de inicio.', 'Cerrar', {
        duration: 4500,
        verticalPosition: 'top'
      });
      return; // Detiene la ejecución si las fechas no son válidas
    }

    // Si todos los campos están llenos, resetea showErrors
    this.showErrors = false;

    let obj = {
      // Datos del contrato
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
      observaciones: this.observaciones,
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
      estado: this.estado,
      contrato_generico: '1',
    };



    // console.log('Objeto a crear:', obj);

    // Llamada al servicio
    let result = await this.service.post('crearContrato', obj);

    if (this._snackBar.valError(result)) return;

    this._snackBar.open('El contrato se ha creado correctamente.');

    if (obj.estado == '0') {
      this._snackBarA.open('Ya hay un contrato activo. El contrato creado esta INACTIVO.', 'Cerrar', {
        duration: 6000,
        verticalPosition: 'top'
      });
    } else if (obj.estado == '1') {
      this._snackBarA.open('No hay un contrato activo. El contrato creado esta ACTIVO.', 'Cerrar', {
        duration: 6000,
        verticalPosition: 'top'
      });
    }

    const datos = { tercero_id: obj.tercero_id, tipo_id_tercero: obj.tipo_id_tercero }

    this.dialogRef.close(datos);

  }

  asignar(model: any, event: any) {
    this[model] = event;

  }

}
