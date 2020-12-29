import { Component, OnInit, Inject, VERSION, ViewChild } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { ListarRecepcionesComponent } from '../listar-recepciones.component';
import {FormBuilder, FormControl,FormGroup, Validators,FormArray} from '@angular/forms';
import { MatStepper } from "@angular/material/stepper";

@Component({
  selector: 'app-form-crear-registro-recepcion',
  templateUrl: './form-crear-registro-recepcion.component.html',
  styleUrls: ['./form-crear-registro-recepcion.component.scss']
})
export class FormCrearRegistroRecepcionComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<ListarRecepcionesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private _formBuilder: FormBuilder
  ) { }

  check_M = true;
  check_D = false;
  
  lote;
  origen;
  registro_sanitario;
  fabricante;
  fechaVencimiento = "";
  _width_fecha_vencimiento = "calc(50% - 66px)";
  _label_fecha_ingreso = "Fecha de Ingreso";
  _width_select_estado_medicamento = "100%";
  label_select_estado_medicamente = "Grado de Defecto";
  label_select_transportadora = "Transportadora";
  label_select_proveedor = "Proveedor";
  label_select_novedad = "Novedad";
  data_select_estado_medicamente = [
    {value: '0', viewValue: 'N/A'},
    {value: '1', viewValue: 'Crítico'},
    {value: '2', viewValue: 'Mayor'},
    {value: '3', viewValue: 'Menor'}
  ];
  label_concepto_calidad_medicamente = "Concepto de Calidad";
  data_concepto_calidad_medicamente = [
    {value: '0', viewValue: 'Aprobado'},
    {value: '1', viewValue: 'Rechazado'},
    {value: '2', viewValue: 'Retenido en Cuarentena'}
  ];

  mainFormGroup: FormGroup;
  firstFormGroup: FormGroup;
  secondFormGroup: FormGroup;

  currentStep = 0;

  obtenerFechaVencimiento($event){
    this.fechaVencimiento = $event;
  }

  checked_M($event){
    console.log("checkedM...", $event);
    if($event.checked){
      this.check_D = false;
    }else{
      this.check_D = true;
    }
  }

  checked_D($event){
    console.log("checkedD...", $event);
    if($event.checked){
      this.check_M = false;
    }else{
      this.check_M = true;
    }
  }

  onNoClick(): void {
    this.dialogRef.close();
  }

  ngOnInit(): void {
    this.mainFormGroup = this._formBuilder.group({
      formCount: 1,
      stepData: this._formBuilder.array([
        this._formBuilder.group({
          //firstName1: ["", Validators.required],
          firstName1: '',
          firstName2: '',
          firstName3: '',
          firstName4: '',
          firstName5: ''
        })
      ])
    });
    this.firstFormGroup = this._formBuilder.group({
      firstCtrl: ["", Validators.required]
    });
    this.secondFormGroup = this._formBuilder.group({
      secondCtrl: ["", Validators.required]
    });
  }

  addInput(currentIndex): void {
    const arrayControl = <FormArray>this.mainFormGroup.controls["stepData"];
    let newGroup = this._formBuilder.group({
      firstName1: '',
      firstName2: '',
      firstName3: '',
      firstName4: '',
      firstName5: ''
    });
    arrayControl.push(newGroup);
    const content = this;
    setTimeout(element => {
      content.currentStep = currentIndex + 1;
    });
  }
  delInput(index: number): void {
    const arrayControl = <FormArray>this.mainFormGroup.controls["stepData"];
    arrayControl.removeAt(index);
  }

}
