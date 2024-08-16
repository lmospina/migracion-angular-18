import { Component, OnInit, Inject } from '@angular/core';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../../services/comunicaciones.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';

@Component({
  selector: 'app-agotado',
  templateUrl: './agotado.component.html',
})
export class Agotado implements OnInit {

    //--------------------------Variables y Constructor--------------------------//


    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private comunicacionesService:ComunicacionesService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
    ) { }


    //---------------------------------Funciones---------------------------------//

    async onChange()

    async ngOnInit(): Promise<void> {

    }

    //-----------------------------------Tabla-----------------------------------//


    //---------------------------------Servicios---------------------------------//
}
