import { Component, OnInit, Inject } from '@angular/core';

import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';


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
