import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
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


  constructor(private formBuilder: FormBuilder,
    private vdService:validacionDespachosService,
    private _snackBar: SnackBarService,
  ) { }


  //---------------------------------Funciones---------------------------------//

  async ngOnInit(): Promise<void> {
    await this.listarOperarios()
    this.inicializarFormulario()
    
  }

  inicializarFormulario() {
    this.formulario = new FormGroup({
      transportadora: new FormControl({value: '', disabled: false}, Validators.required),
      numGuia: new FormControl({value: '', disabled: false}, Validators.required),
      prefijo: new FormControl({value: '', disabled: false}),
      numDocFac: new FormControl({value: '', disabled: false}),
      cliente: new FormControl({value: '', disabled: false}),
      caja: new FormControl({value: '', disabled: false}),
      nevera: new FormControl({value: '', disabled: false}),
      bolsa: new FormControl({value: '', disabled: false}),
      recibe: new FormControl({value: '', disabled: false}),
      observacion: new FormControl({value: '', disabled: false}),
      // email: ['', [Validators.required, Validators.email]],
      // Otros campos y validaciones aquí
    });
  }

  alMenosUnCampoLleno(group: FormGroup) {
    const caja = group.get('caja').value;
    const nevera = group.get('nevera').value;
    const bolsa = group.get('bolsa').value;

    if (!caja && !nevera && !bolsa) {
      return { alMenosUno: true };
    }
    return null;
  }

  async asignar(campo:string, $event){
    this[campo] = $event;
  }

  enviarFormulario() {
    if (this.formulario.valid) {
      console.log('Formulario válido, se puede enviar.');
    } else {
      console.log('Debe llenar al menos un campo.');
    }
  }

  cancelarEdicion() {
    this.formulario.reset(); // Resetea el formulario a su estado inicial
  }

  onKeyPressAll(event: KeyboardEvent) {
    const inputChar = String.fromCharCode(event.keyCode);
    const pattern = /^[0-9]*$/;
    if (!pattern.test(inputChar)) {
      event.preventDefault();
    }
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
    this.listaOperarios = result.payload;
  }  

}
