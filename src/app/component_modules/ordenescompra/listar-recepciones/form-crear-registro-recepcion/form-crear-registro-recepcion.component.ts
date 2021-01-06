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

  recepciones = [{check_D:true, check_M:false}];

  _width = "100%"

  proveedorSeleccionado = "";
  transportadorSeleccionado = "";
  novedadSeleccionado = "";
  fechaIngreso = "";
  _width_fecha_ingreso = "100%";
  _label_fecha_ingreso = "Fecha de Ingreso";
  currentStep = 0;

  mainFormGroup: FormGroup;
  myGroup: FormGroup[] = [];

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

  switchSelectMD(checkId, event, index){
    this.recepciones[index].check_D = (checkId == 'D')?event.checked:!(event.checked);
    this.recepciones[index].check_M = (checkId == 'M')?event.checked:!(event.checked);
    console.log("Switch..", this.recepciones);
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
    this.myGroup[0] = new FormGroup({
      firstName1: new FormControl({ value: "", disabled: false }),
      firstName2: new FormControl({ value: "", disabled: false }),
      firstName3: new FormControl({ value: 0, disabled: false }),
      firstName4: new FormControl({ value: 0, disabled: false }),
      firstName5: new FormControl({ value: '', disabled: false }),
      firstName6: new FormControl({ value: "", disabled: false }),
      firstName7: new FormControl({ value: "", disabled: false })
    });
  }

  addInput(currentIndex): void {
    const arrayControl = <FormArray>this.mainFormGroup.controls["stepData"];
    let newGroup = new FormGroup({
      firstName1: new FormControl({ value: "", disabled: false }),
      firstName2: new FormControl({ value: "", disabled: false }),
      firstName3: new FormControl({ value: 0, disabled: false }),
      firstName4: new FormControl({ value: 0, disabled: false }),
      firstName5: new FormControl({ value: '', disabled: false }),
      firstName6: new FormControl({ value: "", disabled: false }),
      firstName7: new FormControl({ value: "", disabled: false })
    });
    this.recepciones.push({check_D:true, check_M:false});
    this.myGroup.push(newGroup);
    arrayControl.push(newGroup);
    const content = this;
    setTimeout(element => {
      content.currentStep = currentIndex + 1;
    });
  }

  delInput(index: number): void {
    this.recepciones.pop();
    this.myGroup.pop();
    const arrayControl = <FormArray>this.mainFormGroup.controls["stepData"];
    arrayControl.removeAt(index);
  }

  async registrarRecepcion(index: number){
    var horaActual = new Date();
    while (index >= 0){
      console.log(this.myGroup, index);
      var data = {
        guiaId: this.myGroup[index].controls.firstName1.value,
        facturaId: this.myGroup[index].controls.firstName2.value,
        cntCajas: this.myGroup[index].controls.firstName3.value,
        cntNeveras: this.myGroup[index].controls.firstName4.value,
        temperatura: this.myGroup[index].controls.firstName5.value,
        observaciones: this.myGroup[index].controls.firstName6.value,
        ordenCompraId: this.myGroup[index].controls.firstName7.value,
        novedad: this.novedadSeleccionado ,
        proveedor: this.proveedorSeleccionado,
        transportador: this.transportadorSeleccionado,
        fecha: this.fechaIngreso,
        medicamentos: this.recepciones[index].check_M,
        dispositivos: this.recepciones[index].check_D,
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
        this.dialogRef.close();
      }
      index--;
    }
  }
}
