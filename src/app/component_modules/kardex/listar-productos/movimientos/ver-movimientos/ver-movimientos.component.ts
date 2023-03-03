import { Component, Inject, OnInit } from '@angular/core';
import Tabla from '../../../../../helpers_g/tabla';
import Form from '../../../../../helpers_g/form';
import { kardexService } from '../../../../../services/kardex/kardex.service'
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import  ComunicacionesService  from '../../../../../services/comunicaciones.service';
import { movimientos } from '../movimientos.component';

@Component({
    selector: 'app-ver-movimientos',
    templateUrl: './ver-movimientos.component.html',
    styleUrls: ['./ver-movimientos.component.scss']
})

export class verMovimientos implements OnInit {

    constructor(private kardexService: kardexService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public form: Form,
        public dialog: MatDialog,
        private comunicacionesService:ComunicacionesService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialogRef: MatDialogRef<movimientos>) { }

    ngOnInit(): void {

        console.log("verMovimientos ngOnInit ---------------- ", this.data);
    }

}