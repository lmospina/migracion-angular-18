import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import Tabla from 'src/app/helpers_g/tabla';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { FormulacionExternaPendientesComponent } from '../formulacion-externa-pendientes/formulacion-externa-pendientes.component';

@Component({
  selector: 'app-dispensacion-realizar-entrega-externa',
  templateUrl: './dispensacion-realizar-entrega-externa.component.html',
  styleUrls: ['./dispensacion-realizar-entrega-externa.component.scss']
})
export class DispensacionRealizarEntregaExternaComponent implements OnInit {


  sw_domicilio: boolean = false;
  direccion_domicilio: string = "";
  numero_domicilio: string = "";
  observacion_domicilio: string = "";
  observacion: string = "";

  formula: any =[];
  medicamentosTemporales: any = [];

  constructor(
    public tabla: Tabla,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<FormulacionExternaPendientesComponent>,
    private service: FormulacionExternaService,
    private _snackBar: SnackBarService,

  ) { }

  asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    this[model] = event;
  }

  async realizarentrega(pendiente)
  {
    if (pendiente) {
      this.generarEntregaPendientes();
    }else{
      this.generarEntrega();
    }
  }

  async generarEntrega()
  {

    var todo_pendiente = (this.medicamentosTemporales.length==0)?false:true;

    // var obj = {
    //   formula_id_tmp: "",
    //   observacion: "",
    //   todo_pendiente: todo_pendiente,
    //   empresa_id: "",
    //   centro_utilidad: "",
    //   bodega: "",
    //   plan: "",
    //   sw_domicilio: "",
    //   numero_recetario: "",
    //   direccion: this.direccion_domicilio,
    //   telefono: this.numero_domicilio,
    //   observacionDomicilio: this.observacion_domicilio,
    //   pacienteId: "",
    //   tipoDptoId: "",
    //   tipoMpioId: "",
    // }

  }

  async generarEntregaPendientes()
  {
    this.service.comunicacionesService.showLoader();

    var todo_pendiente = (this.medicamentosTemporales.length==0)?1:0;
    var observacion = this.observacion + " No. Formula: " + this.formula.formula_papel + " Paciente " + this.formula.tipo_id_paciente + this.formula.paciente_id + " " + this.formula.nombre_paciente;


    var obj ={
      formula_id: this.formula.formula_id,
      observacion: observacion,
      todo_pendiente: todo_pendiente,
      plan: this.formula.plan_id,
      direccion: this.direccion_domicilio,
      telefono: this.numero_domicilio,
      observacionDomicilio: this.observacion_domicilio,
      pacienteId: this.formula.paciente_id,
      tipoDptoId: this.formula.tipoDptoId,
      tipoMpioId: this.formula.tipoMpioId,
      sw_domicilio: this.formula.sw_domicilio,
      domicilio: this.sw_domicilio,
    }

    
    let generarEntregaPendientes = await this.service.post('generarEntregaPendientes', obj);
    console.log(" generarEntregaPendientes >>>>> ", generarEntregaPendientes);
    if (this._snackBar.valError(generarEntregaPendientes)) return;
    this._snackBar.open("se realizo la dispensacion.",'s')


    this.service.comunicacionesService.hideLoader();
    this.onClose(1, generarEntregaPendientes.payload);

  }

  validarDomicilio() {
    if (this.sw_domicilio == true) {
      if (!this.direccion_domicilio || !this.numero_domicilio || this.direccion_domicilio == '' || this.numero_domicilio == '')
        return true;
    }
    return false;
  }

  onChangeDomicilio() {   
    this.sw_domicilio = !this.sw_domicilio;
  }

  onClose(tipo = 0, dispensacion=null) {
    
    this.dialogRef.close({tipo});
  }

  ngOnInit(): void {
    this.formula = this.data.formula;
    this.medicamentosTemporales = this.data.medicamentosTemporales;
    console.log("this.medicamentosTemporales >>> ", this.medicamentosTemporales);
    
    this.inicializarTabla()
  }

  /********************** INICIA CODIGO TABLA **********************/

  columnas: any = { ...this.tabla.columnas };

  /**
   * Descripcion: funcion encargada de settear los campos de la tabla
   * @returns {void}
 */
  inicializarTabla() {
    let columns: any = [
      { name: 'Medicamento', prop: 'molecula', width: 500},
      { name: 'Cantidad', prop: 'cantidad_despachada', width: 100 },
    ];
    this.columnas.cols   = columns;    
  }
}
