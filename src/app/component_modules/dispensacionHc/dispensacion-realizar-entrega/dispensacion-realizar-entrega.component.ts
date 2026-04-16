import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from 'src/app/helpers_g/tabla';
import { DispensarFormulaDetalleComponent } from '../dispensar-formula-detalle/dispensar-formula-detalle.component';
import { Router } from "@angular/router";



@Component({
  selector: 'app-dispensacion-realizar-entrega',
  templateUrl: './dispensacion-realizar-entrega.component.html',
  styleUrls: ['./dispensacion-realizar-entrega.component.scss']
})
export class DispensacionRealizarEntregaComponent implements OnInit {

  todoPendiente: number;
  estadoEntregaFormula: number;
  tipoEstadoFormula: string = "";
  tienePedientes: boolean = false;
  sw_domicilio: boolean = false;
  numeroRecetario: number;
  observacion: string = "";
  prodBloqueados: boolean = false;
  medicamentosTemporales: any = [];

//datos domicilio
  telefono: string = "";
  celular: string = "";
  direccion_domicilio: string = "";
  observacion_domicilio: string = "";
  listaBarrios: any = [];
  barrio: any = [];

  config  = {ctrl: this};
  validaSms: boolean = true
  errorCelular = ''


  // direccion_domicilio: string = "";
  // telefono_domicilio: string = "";
  // observacion_domicilio: string = "";

  tipoFormula: any = [];
  listaTipoFormula: any = [];

  constructor(
    public tabla: Tabla,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private service: DispensarFormulangService,
    private _snackBar: SnackBarService,
    private dialogRef: MatDialogRef<DispensarFormulaDetalleComponent>,
    private router: Router,

  ) { }

  onChangeDomicilio()
  {
    this.sw_domicilio = !this.sw_domicilio;
  }

  onChangeValidaSms()
  {
    this.validaSms = !this.validaSms;
  }

  async listarTipoFormula()
  {
    let lista_tipo_formula = await this.service.get('listarTipoFormula', {});
    if (this._snackBar.valError(lista_tipo_formula)) return;
    this.listaTipoFormula = lista_tipo_formula.payload;
    console.log("listaTipoFormula >>>> ", this.listaTipoFormula);
    this.inicializarTabla();
  }

  asignarBarrioDomicilio(model: string, event: any){

    let isDomicilioBarrio = this.sw_domicilio && model === 'barrio';
    if (isDomicilioBarrio && event.nivel_de_riesgo == 'Alto')
    {
      this.listaBarrios = [];
      this._snackBar.open('No se permite el envio de domicilio a este barrio', 'w');
      this.onChangeDomicilio();
    }
    else{
      this.asignar(model, event);
    }
  }

  asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    // console.log(" event >>>>>>>>>>>>>> ", JSON.stringify(event));
    this[model] = event;
  }

  validarCelular(){
    if (this.celular && this.celular.length > 10) {
      this.celular = this.celular.slice(0, 10); // Corta el texto a 10 caracteres
  }

  // Validar si el número es válido
  if (this.celular && this.celular.length > 10) {
      this.errorCelular = "El número de celular no puede tener más de 10 dígitos.";
  } else if (this.celular && !/^[0-9]*$/.test(this.celular)) {
      this.errorCelular = "Solo se permiten números.";
  } else {
      this.errorCelular = ""; // Limpiar el mensaje de error si no hay errores
  }
  }

  TFseleccionado(row){
    console.log("row>>>>>>>>>>>>>> ", row);
    console.log("this.observacion >>>>>>>>>>>>>> ", this.observacion);
    return (row.id == this.observacion['id']?true:false);
  }

  async realizarEntregaFormula()
  {
    // console.log("numeroRecetario >>>>>>>>>>>>>> ",this.numeroRecetario);
    // console.log("observacion >>>>>>>>>>>>>> ",this.observacion);
    this.service.comunicacionesService.showLoader();

    var obj = {
      variable: 'ParametrizacionReformular',
      evolucion_id: this.data.evolucion_id,
      observacion: this.observacion+' No. Formula: '+ this.data.numero_formula
      +" No. Evolucion: "+ this.data.evolucion_id
      + " Paciente " +this.data.tipo_id_paciente+ " " +this.data.paciente_id
      + " "+ this.data.nombres
      + " "+ this.data.apellidos,
      tipoFormula: this.tipoFormula,
      sw_domicilio: this.sw_domicilio,
      numero_recetario: this.numeroRecetario || null,
      formulaId: this.data.numero_formula,
      todoPendiente:0,
      tipoEstadoFormula: this.tipoEstadoFormula,
      entregaConPendiente: this.tienePedientes,

      tipoIdPaciente: this.data.tipo_id_paciente,
      pacienteId: this.data.paciente_id,
    }

    console.log( "\ntodoPendiente >>>>>>>> ",this.todoPendiente , "\ntienePedientes >>>>>>>> ",this.tienePedientes, "\nsw_domicilio >>>>>>>> ",this.sw_domicilio);

    obj['telefono'] = this.telefono;
      obj['celular'] = this.celular;
    if ( (this.todoPendiente == 2 || this.tienePedientes == true )&& this.sw_domicilio == true ) {

      obj['tipoDptoId'] = this.data.tipo_pais_id;
      obj['tipoMpioId'] = this.data.tipo_dpto_id;

      obj['direccion'] = this.direccion_domicilio;
      obj['observacionDomicilio'] = this.observacion_domicilio;
      obj['barrio'] = this.barrio;


    }



    var dispensacion= null;
    var todoPendiente = false;
    if(this.estadoEntregaFormula === 0){
      if(this.todoPendiente == 1) {
           dispensacion = await this.service.post('dispensacionNormal', obj);
           this.service.comunicacionesService.hideLoader();
          if (this._snackBar.valError(dispensacion)) return;
          this._snackBar.open(dispensacion.payload.msg,'s')
      }else{
        dispensacion = await this.service.post('guardarTodoPendiente', obj);
        this.service.comunicacionesService.hideLoader();
        todoPendiente = true;
        if (this._snackBar.valError(dispensacion)) return;
        // this._snackBar.open(guardar_todo_pendiente.payload.msg,'s')
        this._snackBar.open(dispensacion.payload.msg,'s')
      }
    }

    if(this.estadoEntregaFormula === 1){
      dispensacion = await this.service.post('dispensacionPendientes', obj);
      this.service.comunicacionesService.hideLoader();
      if (this._snackBar.valError(dispensacion)) return;
      this._snackBar.open(dispensacion.payload.msg,'s')
    }
    this.service.comunicacionesService.hideLoader();
    dispensacion.payload.todoPendiente = todoPendiente
    dispensacion.payload.telefono = this.celular
    dispensacion.payload.validaSms = this.validaSms
    dispensacion.payload.swDomicilio = this.sw_domicilio
    this.onClose(1, dispensacion.payload);

  }

  async consultarProductoTemporal() {
    var obj = {
      evolucion_id: this.data.evolucion_id
    }
    let listaProductoTemporal = await this.service.get('consultarProductoTemporal', obj);

    if (this._snackBar.valError(listaProductoTemporal)) return;
    this.medicamentosTemporales = listaProductoTemporal.payload;
    console.log("veamos que hay en el medicamentosTemporales >>>> ", this.medicamentosTemporales);

    await this.inicializarTabla();
  }

 async buscarBarrios(filtroBarrio, domicilio_previo=false) {
   var obj = {
    filtroBarrio,
    domicilio_previo
   }
   var resultado = await this.service.get('buscarBarrios', obj);

   this.listaBarrios = resultado.payload;
   if (domicilio_previo != false) {
     this.barrio = this.listaBarrios[0]
   }
   return resultado.payload;
 }

 async listarMedicamentosBloqueados() {
   var resultado = await this.service.get('listarMedicamentosBloqueados', {evolucion_id: this.data.evolucion_id,});
   this.prodBloqueados = (resultado.payload.length > 0)? true: this.prodBloqueados;
   this.sw_domicilio = (resultado.payload.length > 0)? false: this.sw_domicilio;

 }

 /**
  * funcion encargada de validar si en caso de ser domicilio los campos correspondientes esten diligenciados
  * @returns boolean
  */
 disableDomicilio (){

  var disable = false;
   if (this.sw_domicilio &&
     (this.celular == null || this.celular == '' ||
       this.direccion_domicilio == null || this.direccion_domicilio == '' ||
       // this.observacion_domicilio == null || this.observacion_domicilio == ''||
       this.barrio.length == 0
     )) {
     disable = true;
   }

   if (this.tipoFormula.id == 11 && (this.numeroRecetario < 1 || this.numeroRecetario == undefined)) {
     disable = true;
   }
   return disable;
 }

 disableVentanaDomicilio ()
 {

   if (this.todoPendiente != 2 && this.tienePedientes == false) {
    this.sw_domicilio = false;
    return true
   }
   return false;
 }

  onClose(tipo = 0, dispensacion=null) {

    this.dialogRef.close({tipo: tipo, dispensacion: dispensacion});
  }

  async ngOnInit(): Promise<void> {
    console.log("data ----------------->>>>> ", this.data);
    this.todoPendiente = this.data.todoPendiente;
    this.tienePedientes = this.data.tienePedientes;
    this.estadoEntregaFormula = this.data.pendientes;
    this.tipoEstadoFormula= this.data.estado_entrega;
    this.sw_domicilio = (this.data.tienedomicilio)

    this.direccion_domicilio  = this.data.direccion_domicilio || this.data.residencia_direccion;
    this.telefono= this.data.residencia_telefono ;
    this.celular= this.data.telefono_domicilio || this.data.celular_telefono;
    this.observacion_domicilio = this.data.observacion_domicilio;
    await this.buscarBarrios(this.data.id_barrio, this.data.tienedomicilio)

    this.listarTipoFormula();
    this.consultarProductoTemporal();
    this.listarMedicamentosBloqueados();
  }

   /********************** INICIA CODIGO TABLA **********************/

   columnas:any = {...this.tabla.columnas};

   /**
           * Descripcion: funcion encargada de settear los campos de la tabla
           * @returns {void}
         */
    inicializarTabla() {
     // let width = 150;
     let columns:any = [
         {name: 'descripcion', prop: 'descripcion', with:150},
     ];
     this.columnas.cols = columns;

     let columnsMedicamentosTemporales:any = [
      // {name: 'descripcion', prop: 'Medicamento', with:150},
      // {name: 'descripcion', prop: 'Cantidad', with:150},
      { name: 'Medicamento',  prop:'descripcion_prod' },
      { name: 'Cantidad',   prop:'cantidad_despachada', width:  150 },
  ];
  if (this.medicamentosTemporales.length >0) {
    this.columnas.colsTempo = columnsMedicamentosTemporales;
  }

   }


}
