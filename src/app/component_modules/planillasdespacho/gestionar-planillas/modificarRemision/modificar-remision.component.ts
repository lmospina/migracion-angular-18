import { Component, Inject, OnInit } from '@angular/core';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service'
import { planillasDespachoService } from 'src/app/services/planillasDespacho/planillasDespacho.service'
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog} from '@angular/material/dialog';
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


    constructor(public dialogRef: MatDialogRef<GenerarPlantilla>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private pdService: planillasDespachoService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
    ) { }

    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {

    }

    //---------------------------------Servicios---------------------------------//

}