import { Component, OnInit, Inject, VERSION, ViewChild } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { ListarRecepcionesComponent } from '../listar-recepciones.component';
import {FormBuilder, FormControl,FormGroup, Validators,FormArray} from '@angular/forms';
import { MatStepper } from "@angular/material/stepper";
import { ListarRecepcionesService } from '../../../../services/ordenescompra/listar-recepciones/listar-recepciones.service';
import { AnimationQueryMetadata } from '@angular/animations';


@Component({
  selector: 'app-form-crear-registro-recepcion',
  templateUrl: './form-crear-registro-recepcion.component.html',
  styleUrls: ['./form-crear-registro-recepcion.component.scss']
})
export class FormCrearRegistroRecepcionComponent implements OnInit {

  proveedores : any[] = [];
  transportadores : any[] = [];
  novedades : any[] = [];

  constructor(
    public dialogRef: MatDialogRef<ListarRecepcionesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private WslistarRecepcionesService:ListarRecepcionesService,
    private _formBuilder: FormBuilder
  ) {}

  check_M = true;
  check_D = false;

  proveedorSeleccionado = "";
  transportadorSeleccionado = "";
  novedadSeleccionado = "";
  fechaIngreso = "";
  _width_fecha_ingreso = "calc(50% - 66px)";
  _label_fecha_ingreso = "Fecha de Ingreso";
  currentStep = 0;

  mainFormGroup: FormGroup;
  myGroup: FormGroup;

  obtenerFechaIngreso($event){
    var mes = $event.getMonth() + 1;
    this.fechaIngreso = ($event.getDate()  + '-' + mes + '-' + $event.getFullYear()).toString();
  }

  async obtenerProveedores(){
    const listproveedores = await this.WslistarRecepcionesService.obtenerProveedores();
    const prov = this.WslistarRecepcionesService.listarproveedores(listproveedores);
    this.proveedores = prov;
    console.log("obtenerProveedores", prov, this.proveedores);
  }
  obtenerProveedor(event: any){
    //event trae todo el objeto seleccionado, no solo el id
    this.proveedorSeleccionado = event.id;
  }

  async obtenerTransportadores(){
    const listransportadoras = await this.WslistarRecepcionesService.obtenerTransportadores();
    const tran = this.WslistarRecepcionesService.listartransportadoras(listransportadoras);
    console.log("obtenerTransportadores", tran);
    this.transportadores = tran;
  }
  obtenerTransportador(event: any){
    //event trae todo el objeto seleccionado, no solo el id
    this.transportadorSeleccionado = event.id;
  }

  async obtenerNovedades(){
    const listnovedades = await this.WslistarRecepcionesService.obtenerNovedades();
    const nove = this.WslistarRecepcionesService.listarnovedades(listnovedades);
    console.log("obtenerNovedades1", nove);
    this.novedades = nove;
  }
  obtenerNovedad(event: any){
    //event trae todo el objeto seleccionado, no solo el id
    this.novedadSeleccionado = event.id;
  }

  checked_M($event){
    console.log("checkedM...", $event);
    this.check_D = ($event.checked) ? false : true;
  }

  checked_D($event){
    console.log("checkedD...", $event);
    this.check_M = ($event.checked) ? false : true;
  }

  async ngOnInit(){
    this.obtenerProveedores();
    this.obtenerTransportadores();
    this.obtenerNovedades();
    this.mainFormGroup = this._formBuilder.group({
      formCount: 1,
      stepData: this._formBuilder.array([
        this._formBuilder.group({
          //firstName1: ["", Validators.required],
        })
      ])
    });
    this.myGroup = new FormGroup({
      firstName1: new FormControl({ value: "", disabled: false }, Validators.required),
      firstName2: new FormControl({ value: "", disabled: false }, Validators.required),
      firstName3: new FormControl({ value: 0, disabled: false }),
      firstName4: new FormControl({ value: 0, disabled: false }),
      firstName5: new FormControl({ value: '', disabled: false }),
      firstName6: new FormControl({ value: "", disabled: false }),
      firstName7: new FormControl({ value: "", disabled: false }, Validators.required)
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

  delInput(index: number, stepper: MatStepper): void {
    stepper.previous();
    const arrayControl = <FormArray>this.mainFormGroup.controls["stepData"];
    arrayControl.removeAt(index);
  }

  async registrarRecepcion(){
    var horaActual = new Date();
    var data = {
      guiaId: this.myGroup.controls.firstName1.value,
      facturaId: this.myGroup.controls.firstName2.value,
      cntCajas: this.myGroup.controls.firstName3.value,
      cntNeveras: this.myGroup.controls.firstName4.value,
      temperatura: this.myGroup.controls.firstName5.value,
      observaciones: this.myGroup.controls.firstName6.value,
      ordenCompraId: this.myGroup.controls.firstName7.value,
      novedad: this.novedadSeleccionado ,
      proveedor: this.proveedorSeleccionado,
      transportador: this.transportadorSeleccionado,
      fecha: this.fechaIngreso,
      medicamentos: this.check_M,
      dispositivos: this.check_D,
      horaIngreso: horaActual.getHours() + ":" + horaActual.getMinutes() + ":" + horaActual.getSeconds(),
      empresaId: "03",
      usuarioId: "1350"
    };
    if ((data.guiaId !== '' && data.facturaId !== '' && data.ordenCompraId !== '', data.proveedor !== '', data.transportador !== '') && (data.cntCajas !== 0 || data.cntNeveras !== 0)){
      if (data.cntNeveras !== 0 && data.temperatura === ''){
        return;
      }
      console.log(data);
      const registroRecepcion = await this.WslistarRecepcionesService.registrarRecepcionMercancia(data);
      console.log(registroRecepcion);
      //this.dialogRef.close();
    }
  }
}
