import { Component, OnInit, Inject } from '@angular/core';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../../services/comunicaciones.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';
import upload from 'src/app/helpers_g/global';

@Component({
    selector: 'app-agotado',
    templateUrl: './agotado.component.html',
    styleUrls: ['./agotado.component.scss']
})
export class Agotado implements OnInit {

    //--------------------------Variables y Constructor--------------------------//

    public files: any[] = [];
    respuestaUpload: any;

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private comunicacionesService: ComunicacionesService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public texto: Texto,
    ) { }


    //---------------------------------Funciones---------------------------------//

    onChange(fileList: any) {
        let file;
        this.respuestaUpload = upload.fileList(fileList, 'pdf')

        if (this.respuestaUpload.valida == 1) {
            this.files = this.respuestaUpload.files;
            file = this.files[0];
        } else {
            this.files = this.respuestaUpload.files;
            this._snackBar.open("Solo se permiten archivos .pdf", 'w');
        }

    }

    openConfirmDialog(pIndex): void {

    }

    async aceptClick(event) {}

    async cancelClick() {}

    async ngOnInit(): Promise<void> {

    }

    //-----------------------------------Tabla-----------------------------------//


    //---------------------------------Servicios---------------------------------//
}
