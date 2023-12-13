import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { validacionDespachosService } from 'src/app/services/validacionDespachos/validacionDespachos.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';


@Component({
  selector: 'app-entrada',
  templateUrl: './entrada.component.html',
  styleUrls: ['./entrada.component.scss']
})
export class EntradaComponent implements OnInit {

  //--------------------------Variables y Constructor--------------------------//

  formulario: FormGroup;
  config  = {ctrl: this}
  listaTransportadoras: any = []
  valueTransportadoras: any

  listaPrefijos: any = []
  valuePrefijos: any

  listaClientes: any = []
  valueClientes: any

  listaOperarios: any = []
  ValueOperarios: any

  modoEdicion: boolean = false

  constructor(private formBuilder: FormBuilder,
    private vdService:validacionDespachosService,
    private _snackBar: SnackBarService,
  ) { }


  //---------------------------------Funciones---------------------------------//

  async ngOnInit(): Promise<void> {
    // await this.listarOperarios()
    this.inicializarFormulario()
  }

  inicializarFormulario() {
    this.formulario = new FormGroup({
      numGuia: new FormControl({value: '', disabled: false}, Validators.required),
      numDocFac: new FormControl({value: '', disabled: false}),
      caja: new FormControl({value: '', disabled: false}, Validators.required),
      nevera: new FormControl({value: '', disabled: false}, Validators.required),
      bolsa: new FormControl({value: '', disabled: false}, Validators.required),
      observacion: new FormControl({value: '', disabled: false}),
    });

    this.formulario.setValidators(this.alMenosUnCampoLleno);
  }

  alMenosUnCampoLleno(control: AbstractControl): ValidationErrors | null {
    const caja = control.get('caja').value;
    const nevera = control.get('nevera').value;
    const bolsa = control.get('bolsa').value;
    const numGuia = control.get('numGuia').value;
  
    if (!caja && !nevera && !bolsa ) {
      return { alMenosUno: true };
    }else if (!numGuia){
      return { alMenosUno: true };
    }  
    return { alMenosUno: false };
  }
  

  async asignar(campo:string, $event){
    this[campo] = $event;
  }

  enviarFormulario() {
    if (!this.formulario.errors.alMenosUno) {
      console.log('Formulario válido, se puede enviar.');
    } else {
      const caja = this.formulario.get('caja').value;
      const nevera = this.formulario.get('nevera').value;
      const bolsa = this.formulario.get('bolsa').value;
      const numGuia = this.formulario.get('numGuia').value;
    
      if (!caja && !nevera && !bolsa ) {
        this._snackBar.open('Debe digitar la Cantidad de empaque', 'e')        
        this.formulario.controls['caja'].setValue(null);
        this.formulario.controls['nevera'].setValue(null);
        this.formulario.controls['bolsa'].setValue(null);
        return ;
      }else if (!numGuia){
        this._snackBar.open('Debe digitar numero de Factura o numero de Guia', 'e')        
        this.formulario.controls['numGuia'].setValue(null);
      }
    }
  }

  cancelarEdicion() {
    console.log("this.formulario.invalid --------------------- ", this.formulario);
    
    this.modoEdicion = false
    // this.formulario.reset();
  }

  onKeyPressAll(event: KeyboardEvent) {
    const inputChar = String.fromCharCode(event.keyCode);
    const pattern = /^[0-9]*$/;
    if (!pattern.test(inputChar)) {
      event.preventDefault();
    }
  }

  modificarEntrada() {
    console.log('Debera modificar la entrada');
    
  }

  modificar(){
    this.modoEdicion = true
  }
  

  ngOnDestroy() {}

  //-----------------------------------Tabla-----------------------------------//




  //---------------------------------Servicios---------------------------------//

  async listarClientes(){

  }

  async listarTransportadoras(){

  }

  async listarOperarios(){
    let result = await this.vdService.listarOperariosBodega({estadoRegistro: '1'})
    if(this._snackBar.valError(result)) return;
    result.payload.unshift({descripcion: '---', operario_id: null});
    this.listaOperarios = result.payload;
  }  

}
