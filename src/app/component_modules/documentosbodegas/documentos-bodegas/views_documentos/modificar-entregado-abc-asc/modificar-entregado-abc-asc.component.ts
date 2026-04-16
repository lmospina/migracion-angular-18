import { Component, Inject, OnInit } from '@angular/core';
import { Abc1Service } from 'src/app/services/bodegas/ABC1/abc1.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { AjustarPrecioAbc1Component } from '../abc1/ajustar-precio-abc1/ajustar-precio-abc1.component';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';

@Component({
  selector: 'app-modificar-entregado-abc-asc',
  templateUrl: './modificar-entregado-abc-asc.component.html',
  styleUrls: ['./modificar-entregado-abc-asc.component.scss']
})
export class ModificarEntregadoABCASCComponent implements OnInit {

  descripcion: string = '';
  nuevo_costo: number = 0;
  justificacion: string = '';
  lista_aprobacion: any = [
    { descripcion: "Orlando Caicedo" },
    { descripcion: "Marisel Artunduaga" },
    { descripcion: "German Torres" },
    { descripcion: "Nancy Perez" },
  ];
  aprobacion: any = [];

  config = { ctrl: this };

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private service: Abc1Service,
    private dialogRef: MatDialogRef<AjustarPrecioAbc1Component>,
    private _snackBar: SnackBarService,

  ) { }

   /**
   * Metodo encargado se modificar las variables del componente
   * @param model nombre de la variable
   * @param event valor a asignar
   */
    asignar(model: string, event: any) {
      console.log(`asignar: \n model: ${model} \n event: ${event} `);
      this[model] = event;
    }

  onClose() {
    this.dialogRef.close();
  }

  async newUpdatedPrice(event) {

    this.data.newPrice = this.nuevo_costo;
     this.data.diferencia =await parseFloat((this.data.newPrice - this.data.costo).toFixed(2));

    if (this.data.existencia != 0.00) {
      this.data.totalDiferencia = await parseFloat((this.data.existencia * this.data.diferencia).toFixed(2));
    } else {
      this.data.totalDiferencia = await parseFloat(this.data.diferencia).toFixed(2);
    }
    this.data.diferencia = await parseFloat((this.data.newPrice - this.data.costo).toFixed(2));

  }

  async bajaCosto()
  {
    var valdiacion = this._valdiar_campos()
    if (valdiacion.continuar)
    {
      this._snackBar.open(valdiacion.msj, 'w');
      return;
    }
    var obj = {
      // ...this.data,
      producto_id: this.data.cod,
      anterior_precio: this.data.costo,
      nuevo_precio: this.data.newPrice,
      total_diferencia: this.data.totalDiferencia,
      aprobacion: this.aprobacion.descripcion,
      justificacion: this.justificacion,
      empresa_nombre: this.service.emp.empresa_nombre,
      usuario_nombre: this.service.emp.nombreUsuario,
      tipo_doc_general_id: (( this.data.tipo_documento == 'ABC')?'ABC1':'ASC1'),
      titulo: (( this.data.tipo_documento == 'ABC')?'AJUSTE BAJA COSTO': 'AJUSTE SUBE COSTO')
    }

    this.service.comunicacionesService.showLoader();
    let actualiza_costo = await this.service.post('bajaCosto', obj);
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(actualiza_costo)) return;

    var response_html = await actualiza_costo.payload.namePdf.replace('.pdf', '.html')
    let namePdf =await '../../../../assets/documents_generated/generals/' + response_html
    await window.open(namePdf, '_blank');

    this.onClose();
  }

  _valdiar_campos()
  {

    var continuar = true;
    var msj = '';

    if(this.aprobacion.length==0)
    {
      continuar = false
      msj='no hay aprobacion'
    }


    if(this.justificacion=='')
    {
      continuar = false
      msj=`falta la justificacion`
    }else if (this.justificacion.length<20) {
      continuar = false
      msj=`La justificacion debe tener al menos 20 caracteres.`
    }


    if ((this.nuevo_costo >= this.data.costo || this.nuevo_costo <= 0) && this.data.tipo_documento == 'ABC') {
      continuar = false
      msj = `el nuevo costo no puede ser mayor o igual a ${this.data.costo}, ni menor o igual 0`
    } else if ((this.nuevo_costo <= this.data.costo || this.nuevo_costo <= 0 ) && this.data.tipo_documento == 'ASC') {
      msj = `el nuevo costo no puede ser menor a ${this.data.costo}.`
    }

    return {continuar:!continuar, msj  }

  }

  ngOnInit(): void {
    console.log("miremos el lado bonito de la vida >>>  ", this.data);
    this.descripcion = this.data.descripcion +" "+ this.data.cod;
    this.nuevo_costo = this.data.newPrice;

  }

}
