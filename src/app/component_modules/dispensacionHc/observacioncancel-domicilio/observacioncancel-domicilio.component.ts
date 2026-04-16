import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { DispensarFormulaDetalleComponent } from '../dispensar-formula-detalle/dispensar-formula-detalle.component';

@Component({
  selector: 'app-observacioncancel-domicilio',
  templateUrl: './observacioncancel-domicilio.component.html',
  styleUrls: ['./observacioncancel-domicilio.component.scss']
})
export class ObservacioncancelDomicilioComponent implements OnInit {

  observacion: string = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private service: DispensarFormulangService,
    private dialogRef: MatDialogRef<DispensarFormulaDetalleComponent>,
    private _snackBar: SnackBarService,

  ) { }

  async cancelarDomicilioJustify(){

    var obj = {
      evolucion_id: this.data.evolucion_id,
      observacion: this.observacion,
      // tipo_id_paciente: this.data.tipo_id_paciente,
      pacienteId: this.data.paciente_id ,
      formula_id: this.data.numero_formula,
      domicilio: this.data.domicilio
    }

    let formulaEntregada = await this.service.post('cancelarDomicilioJustify', obj);
    if (this._snackBar.valError(formulaEntregada)) return;


    this.onClose();
  }


  onClose(data = null) {
    this.dialogRef.close(data);
  }

  ngOnInit(): void {

    console.log("data >>>>>>>>>>> ", this.data);

  }

}
