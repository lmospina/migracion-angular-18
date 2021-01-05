import { Component, OnInit, Inject, VERSION, ViewChild } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { ListarRecepcionesComponent } from '../listar-recepciones.component';
import {FormBuilder, FormControl,FormGroup, Validators,FormArray} from '@angular/forms';
import { MatStepper } from "@angular/material/stepper";
import { ListarRecepcionesService } from '../../../../services/ordenescompra/listar-recepciones/listar-recepciones.service';


@Component({
  selector: 'app-form-crear-registro-recepcion',
  templateUrl: './form-crear-registro-recepcion.component.html',
  styleUrls: ['./form-crear-registro-recepcion.component.scss']
})
export class FormCrearRegistroRecepcionComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<ListarRecepcionesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private WslistarRecepcionesService:ListarRecepcionesService,
    private _formBuilder: FormBuilder
  ) { }

  check_M = true;
  check_D = false;

  proveedores = [];
  proveedorSeleccionado = "";
  transportadores = [];
  transportadorSeleccionado = "";
  novedades = [];
  novedadSeleccionado = "";
  fechaIngreso = "";
  _width_fecha_ingreso = "calc(50% - 66px)";
  _label_fecha_ingreso = "Fecha de Ingreso";
  label_select_transportadora = "Transportadora";
  label_select_novedad = "Novedad";
  currentStep = 0;

  mainFormGroup: FormGroup;
  firstFormGroup: FormGroup;
  secondFormGroup: FormGroup;

  obtenerFechaIngreso($event){
    this.fechaIngreso = $event;
  }

  obtenerProveedores(){
    this.proveedores = this.WslistarRecepcionesService.obtenerProveedores();
  }
  obtenerProveedor($event){
    //event trae todo el objeto seleccionado, no solo el id
    this.proveedorSeleccionado = $event.id;
  }

  obtenerTransportadores(){
    this.transportadores = this.WslistarRecepcionesService.obtenerTransportadores();
  }
  obtenerTransportador($event){
    //event trae todo el objeto seleccionado, no solo el id
    this.transportadorSeleccionado = $event.id;
  }

  obtenerNovedades(){
    this.novedades = this.WslistarRecepcionesService.obtenerNovedades();
  }
  obtenerNovedad($event){
    //event trae todo el objeto seleccionado, no solo el id
    this.novedadSeleccionado = $event.id;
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
    this.obtenerProveedores();
    this.obtenerTransportadores();
    this.obtenerNovedades();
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
