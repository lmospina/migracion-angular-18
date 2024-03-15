import { Component, OnInit, Inject} from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { ListarRecepcionesComponent} from '../listar-recepciones.component';
import {FormBuilder, FormControl, FormGroup, FormArray} from '@angular/forms';
import { OrdenesCompraService } from '../../../../services/ordenescompra/ordenesCompra.service';
import { DftAlertMessageOneBtnComponent} from '../../../../component_utilities/dft-alert-message-one-btn/dft-alert-message-one-btn.component';


@Component({
  selector: 'app-form-crear-registro-recepcion',
  templateUrl: './form-crear-registro-recepcion.component.html',
  styleUrls: ['./form-crear-registro-recepcion.component.scss']
})
export class FormCrearRegistroRecepcionComponent implements OnInit {

  //--------------------------Variables y Constructor--------------------------//

  config = {ctrl: this}
  formularios: FormGroup[] = []
  listaTransportadoras: any = []
  listaProveedores: any = []
  listaOrdenCProveedor: any = []
  checkSalidas: boolean = false
  checkNumFactura: boolean = false
  // valueTransportadora: any[] = [];

  constructor(
    public dialogRef: MatDialogRef<ListarRecepcionesComponent>,
    public dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private ocService:OrdenesCompraService,
    private formBuilder: FormBuilder,
    private _snackBar: SnackBarService,
  ) {}


  //---------------------------------Funciones---------------------------------//
    
  async ngOnInit(){
    this.agregarFormulario()
    this.listarTransportadoras('')
    this.listarProveedores('')
  }

  async asignarForm(campo:string, $event, index){
    this.formularios[index].value[campo] = $event
    if (campo == 'checkSalidas') {
      this[campo] = $event.srcElement.checked
    }else if (campo == 'checkNumFactura'){
      this[campo] = $event.srcElement.checked
    }
  }


  agregarFormulario(): void {
    const formulario = this.formBuilder.group({
      // Aquí puedes definir los campos de tu formulario
      transportadora: [null],
      numGuia: [null],
      fechaIngreso: [null],
      proveedor: [null],
      numOrden: [null],
      numFactura: [null],
      cajas: [null],
      neveras: [null],
      temperatura: [null],
      contiene: [null],
      novedad: [null],
      observacion: [null],
      opciones: [null],
    });
    this.formularios.push(formulario);
  }
  
  eliminarFormulario(index: number): void {
    this.formularios.splice(index, 1);
  }


  //-----------------------------------Tabla-----------------------------------//


  
  //---------------------------------Servicios---------------------------------//

  async listarTransportadoras(obj){
    let result = await this.ocService.get('listarTransportadoras', {obj})
    if(this._snackBar.valError(result)) return []
    return this.listaTransportadoras = result.payload
  }

  async listarProveedores(terminoBusqueda){
    let result = await this.ocService.get('listar', {terminoBusqueda})
    if(this._snackBar.valError(result)) return []
    return this.listaProveedores = result.payload
  }

  async listarOrdenesCompraProveedor(terminoBusqueda){
    let proveedorId
    proveedorId = this.formularios[this.formularios.length-1].value.proveedor.codigo_proveedor_id
    let obj = { terminoBusqueda: terminoBusqueda, proveedorId: proveedorId }
    let result = await this.ocService.get('listarOrdenesCompraProveedor', obj)
    if(this._snackBar.valError(result)) return []
    return this.listaOrdenCProveedor = result.payload
  }


  //   myGroup : any[] = [];
  //   proveedores : any[] = [];
  //   transportadores : any[] = [];
  //   novedades : any[] = [];
  //   nOrden : any[] = [];
  //   _width = "100%"
  //   _width_fecha_ingreso = "100%";
  //   _label_fecha_ingreso = "Fecha de Ingreso";
  //   currentStep = 0;
  //   mainFormGroup: FormGroup;
  //   index: number;
  //   metodoTransortador = {get: "OrdenesCompraService.obtenerTransportadores", list: "OrdenesCompraService.listartransportadoras"};
  //   metodoProvedor = {get: "OrdenesCompraService.obtenerProveedores", list: "OrdenesCompraService.listarproveedores"};
  //   metodoNumeroOrden = {get: "OrdenesCompraService.obtenerOrdenesCompras", list: "OrdenesCompraService.listarOrdenesCompras", ordenId: ""};
  //   recepciones = [{
  //     check_D:true,
  //     check_M:false,
  //     proveedorSeleccionado: "",
  //     transportadorSeleccionado: "",
  //     novedadSeleccionado: "",
  //     nOrdenSeleccionado: "",
  //     fechaIngreso: ""
  //   }];
  // async ngOnInit(){
  //   this.mainFormGroup = this._formBuilder.group({
  //     formCount: 1,
  //     stepData: this._formBuilder.array([
  //       this._formBuilder.group({
  //         guiaId: new FormControl({ value: "", disabled: false }),
  //         facturaId: new FormControl({ value: "", disabled: false }),
  //         cajasId: new FormControl({ value: 0, disabled: false }),
  //         neverasId: new FormControl({ value: 0, disabled: false }),
  //         temperatura: new FormControl({ value: null, disabled: false }),
  //         observaciones: new FormControl({ value: "", disabled: false })
  //       })
  //     ])
  //   });
  //   this.obtenerNovedades();
  // }

  // async obtenerNovedades(){
  //   const listNovedad = await this.OrdenesCompraService.obtenerNovedades();
  //   this.novedades = this.OrdenesCompraService.listarnovedades(listNovedad);
  // }
  // async obtenerNumeroOrdenes(index: number){
  //   const listOrden = await this.OrdenesCompraService.obtenerOrdenesCompras('', this.recepciones[index].proveedorSeleccionado);
  //   this.nOrden = this.OrdenesCompraService.listarOrdenesCompras(listOrden);
  //   console.log("NOORDERN ",this.nOrden);
  // }

  // obtenerFechaIngreso(event: any, index: number){
  //   var mes = (event.getMonth() + 1 < 10) ? "0"+(event.getMonth() + 1) : event.getMonth() + 1;
  //   var dia = (event.getDate() < 10) ? "0"+event.getDate() : event.getDate();
  //   this.recepciones[index].fechaIngreso = `${event.getFullYear()}-${mes}-${dia} ${this.formatoHora(event)}`;
  // }
  // obtenerProveedor(event: any, index: number){
  //   console.log("obtenerProveedor --------------------- ",event);
    
  //   this.recepciones[index].proveedorSeleccionado = event.id;
  //   this.metodoNumeroOrden.ordenId = event.id;
  //   this.obtenerNumeroOrdenes(index);
  // }
  // obtenerTransportador(event: any, index: number){
  //   this.recepciones[index].transportadorSeleccionado = event.id;
  // }
  // obtenerNovedad(event: any, index: number){
  //   this.recepciones[index].novedadSeleccionado = event.id;
  // }
  // obtenerNumeroOrden(event: any, index: number){
  //   this.recepciones[index].nOrdenSeleccionado = event.id;
  // }

  // switchSelectMD(checkId, event, index){
  //   this.recepciones[index].check_D = (checkId == 'D') ? event.checked : !(event.checked);
  //   this.recepciones[index].check_M = (checkId == 'M') ? event.checked : !(event.checked);
  // }

  // addInput(currentIndex){
  //   const arrayControl = <FormArray>this.mainFormGroup.controls["stepData"];
  //   let newGroup = new FormGroup({
  //     guiaId: new FormControl({ value: "", disabled: false }),
  //     facturaId: new FormControl({ value: "", disabled: false }),
  //     cajasId: new FormControl({ value: 0, disabled: false }),
  //     neverasId: new FormControl({ value: 0, disabled: false }),
  //     temperatura: new FormControl({ value: null, disabled: false }),
  //     observaciones: new FormControl({ value: "", disabled: false })
  //   });
  //   this.recepciones.push({
  //     check_D:true,
  //     check_M:false,
  //     proveedorSeleccionado: "",
  //     transportadorSeleccionado: "",
  //     novedadSeleccionado: "",
  //     nOrdenSeleccionado: "",
  //     fechaIngreso: ""
  //   });
  //   arrayControl.push(newGroup);
  //   const content = this;
  //   setTimeout(function (){
  //     content.currentStep = currentIndex + 1;
  //   });
  //   this.nOrden = [];
  //   this.metodoNumeroOrden.ordenId = "";
  //   console.log("Formulario", this.mainFormGroup.value.stepData);
  // }

  // delInput(index: number){
  //   this.alertaGenerica("Advertencia","Esta seguro que quiere eliminar la recepción?",{cancel: true, confirm: true, info: false});
  //   this.index = index;
  // }

  // async registrarRecepcion(){
  //   const arrayControl = this.mainFormGroup.controls["stepData"].value;
  //   var index = 0;
  //   var status = 0;

  //   while(index < arrayControl.length){
  //     var mensaje = "";
  //     var data = {
  //       guiaId: arrayControl[index].guiaId,
  //       facturaId: arrayControl[index].facturaId,
  //       cntCajas: arrayControl[index].cajasId,
  //       cntNeveras: arrayControl[index].neverasId,
  //       temperatura: arrayControl[index].temperatura,
  //       observaciones: arrayControl[index].observaciones,
  //       ordenCompraId: this.recepciones[index].nOrdenSeleccionado,
  //       novedad: this.recepciones[index].novedadSeleccionado,
  //       proveedor: this.recepciones[index].proveedorSeleccionado,
  //       transportador: this.recepciones[index].transportadorSeleccionado,
  //       fecha: this.recepciones[index].fechaIngreso,
  //       medicamentos: this.recepciones[index].check_M,
  //       dispositivos: this.recepciones[index].check_D,
  //       horaIngreso: this.formatoHora(new Date()),
  //       empresaId: JSON.parse(localStorage.getItem("usuario") || '{}').rol.empresa_id.toString(),
  //       usuarioId: JSON.parse(localStorage.getItem("usuario") || '{}').rol.usuario_id.toString(),
  //       status: status
  //     };
  //     if (data.guiaId === ''){ mensaje += "Ingresar el numero de guia"};
  //     if (data.facturaId === ''){ mensaje += (mensaje !== "") ? ", numero de factura" : "Ingresar el numero de factura";}
  //     if (data.ordenCompraId === ''){ mensaje += (mensaje !== "") ? ", numero de orden" : "Ingresar el numero de orden";}
  //     if (data.cntCajas === 0 && data.cntNeveras === 0){ mensaje += (mensaje !== "") ? ", cantidad recibidad" : "Ingresar la cantidad recibidad";}
  //     if (data.cntNeveras !== 0 && data.temperatura === null){ mensaje += (mensaje !== "") ? ", temperatura" : "Ingresar la temperatura";}
  //     if (data.proveedor === ''){ mensaje += (mensaje !== "") ? ", seleccionar proovedor" : "Seleccionar proovedor";}
  //     if (data.transportador === ''){ mensaje += (mensaje !== "") ? ", seleccionar transportadora" : "Seleccionar transportadora";}

  //     if (mensaje !== ""){this.alertaGenerica("Advertencia",mensaje + ".",{cancel: false, confirm: false, info: true});}
  //     console.log(data, mensaje);
  //     if (mensaje === ""){
  //       const registroRecepcion = await this.OrdenesCompraService.registrarRecepcionMercancia(data);
  //       console.log("Dentro del for", registroRecepcion);
  //       if(registroRecepcion.error){break;}
  //     }
  //     status = 1;
  //     index++
  //   }
  //   if(index === arrayControl.length){
  //     const registroRecepcion = await this.OrdenesCompraService.registrarRecepcionMercancia({status: 2});
  //     console.log("Finalizado", registroRecepcion);
  //   }
  //   //this.dialogRef.close();
  // }

  // formatoHora(time: any){
  //   var horas = (time.getHours() < 10) ? "0"+time.getHours() : time.getHours();
  //   var minutos = (time.getMinutes() < 10) ? "0"+time.getMinutes() : time.getMinutes();
  //   var seconds = (time.getSeconds() < 10) ? "0"+time.getSeconds() : time.getSeconds();

  //   return `${horas}:${minutos}:${seconds}`;
  // }

  // alertaGenerica(titulo: string, mensaje: string, buttons: any){
  //   const dialogAlert = this.dialog.open(DftAlertMessageOneBtnComponent,
  //     {
  //       disableClose: true,
  //       data: {
  //         titulo: titulo,
  //         mensaje: mensaje,
  //         buttons: buttons
  //       }
  //     }
  //   );

  //   dialogAlert.afterClosed().subscribe(result => {
  //     console.log('The dialog was closed');
  //     if (result === "confirm") {
  //       this.recepciones.splice(this.index, 1);
  //       const arrayControl = <FormArray>this.mainFormGroup.controls["stepData"];
  //       document.getElementById("formModalRecepcion"+this.index).style.display = "none";
  //       arrayControl.removeAt(this.index);
  //       if(arrayControl.value.length === 0){
  //         this.dialogRef.close();
  //       }
  //     }
  //   });
  // }
}
