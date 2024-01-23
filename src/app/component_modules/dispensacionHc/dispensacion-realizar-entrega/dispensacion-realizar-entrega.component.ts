import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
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
  numero_domicilio: string = "";
  direccion_domicilio: string = "";
  observacion_domicilio: string = "";
  numeroReceratio: number;
  observacion: string = "";
  medicamentosTemporales: any = [];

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

  async listarTipoFormula()
  {
    let lista_tipo_formula = await this.service.get('listarTipoFormula', {});
    if (this._snackBar.valError(lista_tipo_formula)) return;
    this.listaTipoFormula = lista_tipo_formula.payload;
    console.log("listaTipoFormula >>>> ", this.listaTipoFormula);
    this.inicializarTabla();
  }

  asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    this[model] = event;
  }

  TFseleccionado(row){
    console.log("row>>>>>>>>>>>>>> ", row);
    console.log("this.observacion >>>>>>>>>>>>>> ", this.observacion);
    return (row.id == this.observacion['id']?true:false);
  }

  async realizarEntregaFormula()
  {
    console.log("numeroReceratio >>>>>>>>>>>>>> ",this.numeroReceratio);
    console.log("observacion >>>>>>>>>>>>>> ",this.observacion);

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
      numero_recetario: this.numeroReceratio || null,
      formulaId: this.data.numero_formula,
      todoPendiente:0,
      tipoEstadoFormula: this.tipoEstadoFormula,

      tipoIdPaciente: this.data.tipo_id_paciente,
      pacienteId: this.data.paciente_id,
    }

    console.log( "\ntodoPendiente >>>>>>>> ",this.todoPendiente , "\ntienePedientes >>>>>>>> ",this.tienePedientes, "\nsw_domicilio >>>>>>>> ",this.sw_domicilio);
    if ( (this.todoPendiente == 2 || this.tienePedientes == true )&& this.sw_domicilio == true ) {

      obj['tipoDptoId'] = this.data.tipo_pais_id;
      obj['tipoMpioId'] = this.data.tipo_dpto_id;
      obj['telefono'] = this.numero_domicilio;
      obj['dirrecion'] = this.direccion_domicilio;
      obj['observacionDomicilio'] = this.observacion_domicilio;
      
    }


    
    var dispensacion= null;
    if(this.estadoEntregaFormula === 0){
      if(this.todoPendiente == 1) {
           dispensacion = await this.service.post('dispensacionNormal', obj);
          if (this._snackBar.valError(dispensacion)) return;
          this._snackBar.open(dispensacion.payload.msg,'s')
      }else{
        let guardar_todo_pendiente = await this.service.post('guardarTodoPendiente', obj);
        if (this._snackBar.valError(guardar_todo_pendiente)) return;
        // this._snackBar.open(guardar_todo_pendiente.payload.msg,'s')
      }
    }  

    if(this.estadoEntregaFormula === 1){
      dispensacion = await this.service.post('dispensacionPendientes', obj);
      if (this._snackBar.valError(dispensacion)) return;
      this._snackBar.open(dispensacion.payload.msg,'s')
    }
    this.service.comunicacionesService.hideLoader();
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

  onClose(tipo = 0, dispensacion=null) {
    
    this.dialogRef.close({tipo: tipo, dispensacion: dispensacion});
  }

  ngOnInit(): void {
    console.log("data ----------------->>>>> ", this.data);
    this.todoPendiente = this.data.todoPendiente;
    this.tienePedientes = this.data.tienePedientes;
    this.estadoEntregaFormula = this.data.pendientes;
    this.tipoEstadoFormula= this.data.estado_entrega;

    this.direccion_domicilio  = this.data.direccion_domicilio || this.data.residencia_direccion;
    this.numero_domicilio= this.data.telefono_domicilio || this.data.residencia_telefono;
    this.observacion_domicilio = this.data.observacion_domicilio;
    this.listarTipoFormula();
    this.consultarProductoTemporal();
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
