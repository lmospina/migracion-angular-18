import { Component, OnInit, Inject } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import {ErrorStateMatcher} from '@angular/material/core';
import { FormControl, FormGroupDirective, NgForm, Validators } from '@angular/forms';
import { ListarOrdenesComponent } from '../listar-ordenes.component'


export class MyErrorStateMatcher implements ErrorStateMatcher {
    isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
      const isSubmitted = form && form.submitted;
      return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
    }
  }
  
  /** @title Input with a custom ErrorStateMatcher */
  @Component({
    selector: 'app-form-correo-envio',
    templateUrl: './form-correo-envio.component.html',
    styleUrls: ['./form-correo-envio.component.scss']
})
export class FormCorreoEnvio implements OnInit{

  emailFormControl = new FormControl('', [Validators.required, Validators.email]);  
  matcher = new MyErrorStateMatcher();
  numeroOrden: any = '';
  nombreProveedor: any = '';
  proveedor: any = '';
  disableButton: boolean = true;

  constructor(public dialogRef: MatDialogRef<ListarOrdenesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog)  {}

  async ngOnInit(){
    this.numeroOrden = this.data.orden;
    this.nombreProveedor = this.data.nombre_destino;
    this.proveedor = 'Orden de Compra No-'+this.numeroOrden+'. \nPara el Proveedor '+this.nombreProveedor;

  }

  validarDatos(){
    // this.disableButton = (this.cantidad !== null && this.cantidadPresentacion !== null  && this.valorPresentacion !== null) ? false : true;        
  }

  disable($event){

    if ($event == 'VALID') {
      this.disableButton = false;
    }else{
      this.disableButton = true;
    }
      
    console.log("disable ---------------------------------- ",$event);
    
  }

  //Cierra ventana sin hacer ningun cambio
  cancelClick(): void {
    this.dialogRef.close();
  }

  //Cierra ventana y envia los datos ajustados
  aceptClick():void {
    this.dialogRef.close();
  }  

}