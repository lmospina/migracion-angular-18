import { Component, Inject, OnInit } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import { planillasDespachoService } from 'src/app/services/planillasDespacho/planillasDespacho.service'
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';    //Angular 15
//import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialogRef as MatDialogRef, MatLegacyDialog as MatDialog} from '@angular/material/legacy-dialog';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import { GenerarPlantilla } from '../generarPlantilla/generar-plantilla.component'

@Component({
  selector: 'app-modificar-remision',
  templateUrl: './modificar-remision.component.html',
  styleUrls: ['../gestionar-planillas.component.scss']
})
export class modificarRemision implements OnInit {

    //--------------------------Variables y Constructor--------------------------//

    valueDocumento: string
    valueCajas: number
    valueNeveras: number
    valueBolsas: number


    constructor(public dialogRef: MatDialogRef<GenerarPlantilla>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private pdService: planillasDespachoService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
    ) {
        this.valueDocumento = this.data.prefijo+'-'+this.data.numero
        this.valueCajas = this.data.cantidad_cajas
        this.valueNeveras = this.data.cantidad_neveras
        this.valueBolsas = this.data.cantidad_bolsas
    }

    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {

    }

    asignar(campo: string, $event: any) {
        this[campo] = $event;
    }

    async guardar(){
        await this.modificarDocumentoPlanilla()
    }

    //---------------------------------Servicios---------------------------------//

    async modificarDocumentoPlanilla(){
        this.data.cantidad_cajas = this.valueCajas? this.valueCajas: 0
        this.data.cantidad_neveras = this.valueNeveras? this.valueNeveras: 0
        this.data.cantidad_bolsas = this.valueBolsas? this.valueBolsas: 0
        let result = await this.pdService.post('modificarDocumentoPlanilla', this.data)
        if(this._snackBar.valError(result)) return []
        this._snackBar.open('Documento actualizado correctamente', 's')
    }

}
