import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from '../../../helpers_g/tabla';
import { FormulacionExternaComponent } from '../formulacion-externa/formulacion-externa.component';

@Component({
  selector: 'app-registro-llamadas',
  templateUrl: './registro-llamadas.component.html',
  styleUrls: ['./registro-llamadas.component.scss']
})
export class RegistroLlamadasComponent implements OnInit {

  numero_formula:string = "";
  identificacion:string = "";
  paciente:string = "";
  plan:string = "";
  fecha_formulacion:string = "";

  nombre_contacto:string = "";
  telefono_contacto:string = "";
  parentesco:string = "";
  observacion:string = "";

  medicamentosPendientes:any =[];
  resgistroLLamadas:any =[];


  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public tabla: Tabla,
    private _snackBar: SnackBarService,
    private service: FormulacionExternaService,
    private dialogRef: MatDialogRef<FormulacionExternaComponent>,

  ) { }

  async listarMedicamentosPendientesPorDispensar()
  {
    let listaMedicamentosPendientesPorDispensar = await this.service.get('listarMedicamentosPendientesPorDispensar', {numero_formula: this.numero_formula});
    console.log(" listaMedicamentosPendientesPorDispensar >>>>> ", listaMedicamentosPendientesPorDispensar);
    if (this._snackBar.valError(listaMedicamentosPendientesPorDispensar)) return;
    this.medicamentosPendientes = listaMedicamentosPendientesPorDispensar.payload;
    this.inicializarTabla()
  }

  async insertarLlamadaPacientes()
  {
    var observacion = this.observacion + " No. Formula: " + this.numero_formula + " Paciente " + this.data.tipo_id_paciente + this.data.paciente_id + " " + this.data.nombre_paciente;

    var obj = {
      formula_id: this.numero_formula,
      nombre_contacto: this.nombre_contacto,
      telefono_contacto: this.telefono_contacto,
      parentesco: this.parentesco,
      observacion: observacion,
    }
    let insertarLlamadaPacientes = await this.service.post('insertarLlamadaPacientes', obj);
    console.log(" insertarLlamadaPacientes >>>>> ", insertarLlamadaPacientes);
    if (this._snackBar.valError(insertarLlamadaPacientes)) return;
    this._snackBar.open("se guardo el resgistro de la llamada.", "s");
    this.nombre_contacto = "";
    this.telefono_contacto = "";
    this.parentesco = "";
    this.observacion = "";
    this.listarLlamadasPacientes()
  }

  async listarLlamadasPacientes()
  {
    let listaLlamadasPacientes = await this.service.get('listarLlamadasPacientes', {formula_id: this.numero_formula});
    console.log(" listarLlamadasPacientes >>>>> ", listaLlamadasPacientes);
    if (this._snackBar.valError(listaLlamadasPacientes)) return;
    this.resgistroLLamadas = listaLlamadasPacientes.payload;
  }

  validarCampos() {
    return (
      this.nombre_contacto == "" ||
      this.telefono_contacto == "" ||
      this.parentesco == "" ||
      this.observacion == ""
    ) ? true : false;
  }

  onClose()
  {
    this.dialogRef.close();
  }


  ngOnInit(): void {
    console.log("data >>> ", this.data);
    this.numero_formula=this.data.formula_id;
    this.identificacion = this.data.tipo_id_paciente +" "+ this.data.paciente_id;
    this.paciente = this.data.nombre_paciente;
    this.plan = this.data.plan_descripcion;
    this.fecha_formulacion = this.data.fecha_formula;
    this.listarMedicamentosPendientesPorDispensar();
    this.listarLlamadasPacientes();
  }

  colums: any = { ...this.tabla.columnas };

  inicializarTabla() {
    let width = 150;
    let columns_pendientes: any = [
      { name: '#Codigo',  prop:'codigo_producto', width:  250 },
      { name: 'Medicamento',  prop:'molecula', width:  700 },
      { name: 'Cantidad',  prop:'cantidad', width:  150 },
      { name: 'Pendiente',  prop:'cantidad_pendiente', width:  150 },
    ];

    let columns_registros_llamadas: any = [
      { name: 'Nombre contacto',  prop:'contacto_nombre', width:  150 },
      { name: 'Parentezco contacto',  prop:'contacto_parentezco', width:  150 },
      { name: 'Telefono',  prop:'tel_contacto', width:  150 },
      { name: 'Observacion vencimiento',  prop:'observacion', width:  150 },
      { name: 'Fecha',  prop:'fecha', width:  150 },
      { name: 'Usuario',  prop:'usuario', width:  150 },

    ];


    this.colums.colsPendientes = columns_pendientes;
    this.colums.colsLLamadas= columns_registros_llamadas;
    console.log('this.colums.cols', this.colums.cols);
  }

}
