import { Component, OnInit, Inject } from '@angular/core';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../../services/comunicaciones.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';

@Component({
  selector: 'app-ingresar-traslado',
  templateUrl: './ingresar-traslado.component.html',
})
export class IngresarTraslado implements OnInit {

    //--------------------------Variables y Constructor--------------------------//

    numeroTraslado:string = "";
    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private comunicacionesService:ComunicacionesService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
    ) { }


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {

    }

    //-----------------------------------Tabla-----------------------------------//


    //---------------------------------Servicios---------------------------------//
}
