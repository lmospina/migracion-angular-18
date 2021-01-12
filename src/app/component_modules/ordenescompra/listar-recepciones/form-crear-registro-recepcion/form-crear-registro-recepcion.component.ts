import { Component, OnInit, Inject} from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { ListarRecepcionesComponent} from '../listar-recepciones.component';
import {FormBuilder, FormControl, FormGroup, FormArray} from '@angular/forms';
import { ListarRecepcionesService} from '../../../../services/ordenescompra/listar-recepciones/listar-recepciones.service';
import { DftAlertMessageOneBtnComponent} from '../../../../component_utilities/dft-alert-message-one-btn/dft-alert-message-one-btn.component';


@Component({
  selector: 'app-form-crear-registro-recepcion',
  templateUrl: './form-crear-registro-recepcion.component.html',
  styleUrls: ['./form-crear-registro-recepcion.component.scss']
})
export class FormCrearRegistroRecepcionComponent implements OnInit {

  proveedores : any[] = [];
  myGroup : any[] = [];
  transportadores : any[] = [];
  novedades : any[] = [];
  nOrden : any[] = [];
  _width = "100%"
  _width_fecha_ingreso = "100%";
  _label_fecha_ingreso = "Fecha de Ingreso";
  currentStep = 0;
  mainFormGroup: FormGroup;
  recepciones = [{
    check_D:true, 
    check_M:false,
    proveedorSeleccionado: "",
    transportadorSeleccionado: "",
    novedadSeleccionado: "",
    nOrdenSeleccionado: "",
    fechaIngreso: ""
  }];

  constructor(
    public dialogRef: MatDialogRef<ListarRecepcionesComponent>,
    public dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private WslistarRecepcionesService:ListarRecepcionesService,
    private _formBuilder: FormBuilder
  ) {}
  
  async ngOnInit(){
    this.mainFormGroup = this._formBuilder.group({
      formCount: 1,
      stepData: this._formBuilder.array([
        this._formBuilder.group({
          guiaId: new FormControl({ value: "", disabled: false }),
          facturaId: new FormControl({ value: "", disabled: false }),
          cajasId: new FormControl({ value: 0, disabled: false }),
          neverasId: new FormControl({ value: 0, disabled: false }),
          temperatura: new FormControl({ value: '', disabled: false }),
          observaciones: new FormControl({ value: "", disabled: false })
        })
      ])
    });
    this.obtenerProveedores();
    this.obtenerTransportadores();
    this.obtenerNovedades();
  }
  
  /******
  obtenerFechaIngreso: Obtiene la fecha en formato D/M/YYYY
  ******/
  obtenerFechaIngreso(event: any, index: number){
    var mes = event.getMonth() + 1;
    this.recepciones[index].fechaIngreso = (event.getDate()  + '-' + mes + '-' + event.getFullYear()).toString();
  }

  /******
  obtenerProveedores: Obtiene la fecha en formato D/M/YYYY
  Variables:

  ******/
  async obtenerProveedores(){
    const listproveedores = await this.WslistarRecepcionesService.obtenerProveedores();
    this.proveedores = this.WslistarRecepcionesService.listarproveedores(listproveedores);
  }
  obtenerProveedor(event: any, index: number){
    this.recepciones[index].proveedorSeleccionado = event.id;
    this.obtenerNumeroOrdenes(index);
  }

  async obtenerTransportadores(){
    const listransportadoras = await this.WslistarRecepcionesService.obtenerTransportadores();
    this.transportadores = this.WslistarRecepcionesService.listartransportadoras(listransportadoras);
  }
  obtenerTransportador(event: any, index: number){
    this.recepciones[index].transportadorSeleccionado = event.id;
  }

  async obtenerNovedades(){
    const listnovedades = await this.WslistarRecepcionesService.obtenerNovedades();
    this.novedades = this.WslistarRecepcionesService.listarnovedades(listnovedades);
  }
  obtenerNovedad(event: any, index: number){
    this.recepciones[index].novedadSeleccionado = event.id;
  }

  async obtenerNumeroOrdenes(index: number){
    const listOrden = await this.WslistarRecepcionesService.obtenerOrdenesCompras(this.recepciones[index].proveedorSeleccionado);
    this.nOrden = this.WslistarRecepcionesService.listarOrdenesCompras(listOrden);
  }
  obtenerNumeroOrden(event: any, index: number){
    this.recepciones[index].nOrdenSeleccionado = event.id;
  }

  switchSelectMD(checkId, event, index){
    this.recepciones[index].check_D = (checkId == 'D')?event.checked:!(event.checked);
    this.recepciones[index].check_M = (checkId == 'M')?event.checked:!(event.checked);
  }

  addInput(currentIndex){
    const arrayControl = <FormArray>this.mainFormGroup.controls["stepData"];
    let newGroup = new FormGroup({
      guiaId: new FormControl({ value: "", disabled: false }),
      facturaId: new FormControl({ value: "", disabled: false }),
      cajasId: new FormControl({ value: 0, disabled: false }),
      neverasId: new FormControl({ value: 0, disabled: false }),
      temperatura: new FormControl({ value: '', disabled: false }),
      observaciones: new FormControl({ value: "", disabled: false })
    });
    this.recepciones.push({
      check_D:true, 
      check_M:false,
      proveedorSeleccionado: "",
      transportadorSeleccionado: "",
      novedadSeleccionado: "",
      nOrdenSeleccionado: "",
      fechaIngreso: ""
    });
    arrayControl.push(newGroup);
    const content = this;
    setTimeout(element => {
      content.currentStep = currentIndex + 1;
    });
    console.log("Formulario", this.mainFormGroup.value.stepData);
  }

  delInput(index: number): void {
    this.alertaGenerica("Advertencia","Esta seguro que quiere eliminar la recepción");
    this.recepciones.pop();
    const arrayControl = <FormArray>this.mainFormGroup.controls["stepData"];
    arrayControl.removeAt(index);
  }

  async registrarRecepcion(index: number){
    var horaActual = new Date();
    while (index >= 0){
      var data = {
        guiaId: this.mainFormGroup.value.stepData[index].guiaId,
        facturaId: this.mainFormGroup.value.stepData[index].facturaId,
        cntCajas: this.mainFormGroup.value.stepData[index].cajasId,
        cntNeveras: this.mainFormGroup.value.stepData[index].neverasId,
        temperatura: this.mainFormGroup.value.stepData[index].temperatura,
        observaciones: this.mainFormGroup.value.stepData[index].observaciones,
        ordenCompraId: this.recepciones[index].nOrdenSeleccionado,
        novedad: this.recepciones[index].novedadSeleccionado,
        proveedor: this.recepciones[index].proveedorSeleccionado,
        transportador: this.recepciones[index].transportadorSeleccionado,
        fecha: this.recepciones[index].fechaIngreso,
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
      }
      index--;
    }
    this.dialogRef.close();
  }

  alertaGenerica(titulo: string, mensaje: string){
    this.dialog.open(DftAlertMessageOneBtnComponent,
      {
        disableClose: true,
        data: {
          titulo: titulo,
          mensaje: mensaje
        }
      }
    );
  }
}
