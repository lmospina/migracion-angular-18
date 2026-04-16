import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { DispensarFormulaDetalleComponent } from '../dispensar-formula-detalle/dispensar-formula-detalle.component';

@Component({
  selector: 'app-dispensar-autoriza-dispensacion',
  templateUrl: './dispensar-autoriza-dispensacion.component.html',
  styleUrls: ['./dispensar-autoriza-dispensacion.component.scss']
})
export class DispensarAutorizaDispensacionComponent implements OnInit {
  Observacion: any = [];
  ultimoRegistro: any = [];
  tipoObservacion = [
    { id: '0', descripcion: "Entrega tarde"},
    { id: '1', descripcion: "Aumento de dosis"},
    { id: '2', descripcion: "No cumple el tiempo de tratamiento"}
  ];

  constructor(
    private  service: DispensarFormulangService,
    private _snackBar: SnackBarService,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<DispensarFormulaDetalleComponent>,
  ) { }

  asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    this[model] = event;
  }

  async realizarEntregaFormula()
  {
    console.log("*--**--*-*-*-*-*-**-", this.Observacion.length);

    if (this.Observacion.length == 0) {
      this._snackBar.open("Debe seleccionar una opcion.", 'w');
    } else {
      var obj = {
        evolucion_id: this.data.formula.evolucion_Id,
        codigo_producto: this.data.formula.codigo_producto_fo,
        observacion: this.Observacion.descripcion
      }

      let formulaEntregada = await this.service.post('autorizarDispensacionMedicamento', obj);
      if (this._snackBar.valError(formulaEntregada)) return;
      this.onClose(formulaEntregada.payload[0].evolucion_id)
    }
  }



  onClose(data = null) {
    this.dialogRef.close(data);
  }

  ngOnInit(): void {
    console.log("vamos que nos trajeron en el data DispensarAutorizaDispensacionComponent >>>>  ", this.data);
    this.ultimoRegistro = this.data.ultimoRegistro[0]

  }

}
