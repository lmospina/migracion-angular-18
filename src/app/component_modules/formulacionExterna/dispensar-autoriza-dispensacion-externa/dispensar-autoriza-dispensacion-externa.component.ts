import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { LotesMedicamentosFormuladosExternaComponent } from '../lotes-medicamentos-formulados-externa/lotes-medicamentos-formulados-externa.component';

@Component({
    selector: 'app-dispensar-autoriza-dispensacion-externa',
    templateUrl: './dispensar-autoriza-dispensacion-externa.component.html',
    styleUrls: ['./dispensar-autoriza-dispensacion-externa.component.scss']
})
export class DispensarAutorizaDispensacionExternaComponent implements OnInit {
    Observacion: any = [];
    tipoObservacion = [
        { id: '0', descripcion: "Entrega tarde" },
        { id: '1', descripcion: "Aumento de dosis" },
        { id: '2', descripcion: "No cumple el tiempo de tratamiento" }
    ];
    constructor(
        private service: FormulacionExternaService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private dialogRef: MatDialogRef<DispensarAutorizaDispensacionExternaComponent>,
        private _snackBar: SnackBarService,
    ) { }

    asignar(model: string, event: any) {
        console.log(`asignar: \n model: ${model} \n event: ${event} `);
        this[model] = event;
    }

    async realizarEntregaFormula() {
    console.log(this.data)
        if (this.Observacion.length <= 0) {
            this._snackBar.open("Debe seleccionar el tipo de observacion.", 'w');
            return;
        }
        var obj = {
            fe_medicamento_id: this.data.detalleFormula.producto.fe_medicamento_id,
            observacion_autorizacion: this.Observacion.descripcion
        }
        console.log("obj en realizarEntregaFormula >>> ", obj);
        let medicamentoAutotizado = await this.service.post('updateAutorizacionPorMedicamento', obj);
        console.log("medicamentoAutotizado >>>> ", medicamentoAutotizado);
        if (this._snackBar.valError(medicamentoAutotizado)) return;
        this.onClose(true);

    }

    onClose(data) {
        this.dialogRef.close(data);
    }

    ngOnInit(): void {
        console.log("data >>>>>>>>>>> ", this.data);
    }

}
