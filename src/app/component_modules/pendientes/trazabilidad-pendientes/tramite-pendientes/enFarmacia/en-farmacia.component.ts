import { Component, OnInit, Input } from '@angular/core';
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
//import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';

@Component({
    selector: 'app-en-farmacia',
    templateUrl: './en-farmacia.component.html',
})
export class EnFarmacia implements OnInit {
    @Input() data: any;

    //--------------------------Variables y Constructor--------------------------//
    observacion: string = "";

    constructor(
        private _snackBar: SnackBarService,
    ) { }


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        this.observacion = this.data.en_farmacia
    }

    getObservacion(): string {
        return this.observacion;
    }

    //-----------------------------------Tabla-----------------------------------//


    //---------------------------------Servicios---------------------------------//
}
