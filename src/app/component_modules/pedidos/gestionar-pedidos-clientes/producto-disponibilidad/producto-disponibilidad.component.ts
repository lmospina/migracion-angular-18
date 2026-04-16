import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';


@Component({
  selector: 'app-producto-disponibilidad',
  templateUrl: './producto-disponibilidad.component.html',
  styleUrls: ['./producto-disponibilidad.component.scss']
})
export class ProductoDisponibilidadComponent implements OnInit {

    constructor(
        public dialogRef: MatDialogRef<ProductoDisponibilidadComponent>,
        @Inject(MAT_DIALOG_DATA) public producto: any,
    ) { }

    ngOnInit(): void {
    }

    onNoClick(): void {
        this.dialogRef.close();
    }

}
