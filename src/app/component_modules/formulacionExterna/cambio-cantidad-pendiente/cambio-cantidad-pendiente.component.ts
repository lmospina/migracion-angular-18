import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { FormulacionExternaPendientesComponent } from '../formulacion-externa-pendientes/formulacion-externa-pendientes.component';

@Component({
  selector: 'app-cambio-cantidad-pendiente',
  templateUrl: './cambio-cantidad-pendiente.component.html',
  styleUrls: ['./cambio-cantidad-pendiente.component.scss']
})
export class CambioCantidadPendienteComponent implements OnInit {

  cantidad:number = 0;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<FormulacionExternaPendientesComponent>,
    private service: FormulacionExternaService,
    private _snackBar: SnackBarService,

  ) { }

  async guardarNuevaCantidadPendiente()
  {
    var obj = {
      esm_pendiente_dispensacion_id: this.data.producto.esm_pendiente_dispensacion_id,
      cantidad: this.cantidad
    }
    console.log("veamos el lido OBJ >>> ", obj);

    let guardarNuevaCantidadPendiente = await this.service.post('guardarNuevaCantidadPendiente', obj);
    console.log(" guardarNuevaCantidadPendiente >>>>> ", guardarNuevaCantidadPendiente);
    if (this._snackBar.valError(guardarNuevaCantidadPendiente)) return;
    this._snackBar.open("se actualizo la cantidad del pendiente.",'s')
    this.onClose();
  }

  onClose()
  {
    this.dialogRef.close();

  }

  ngOnInit(): void {
    console.log("data >>>>>>>> ", this.data);

  }

}
