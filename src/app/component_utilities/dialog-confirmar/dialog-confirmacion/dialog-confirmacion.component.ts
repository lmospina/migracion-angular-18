import { Component, OnInit, Inject, Input } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';

@Component({
  selector: 'app-dialog-confirmacion',
  templateUrl: './dialog-confirmacion.component.html',
  styleUrls: ['./dialog-confirmacion.component.scss']
})
export class DialogConfirmacionComponent implements OnInit {

    @Input() title: any;
    @Input() mensaje: any;
    @Input() _mostrarBotones: boolean = true;

    @Input() get mostrarBotones(): boolean {
        return this._mostrarBotones;
    }

    set mostrarBotones(value: boolean) {
        this._mostrarBotones = value;
    }

    constructor(
        public dialogRef: MatDialogRef<DialogConfirmacionComponent>,
        @Inject(MAT_DIALOG_DATA) public info: any,
    ) { }

    ngOnInit(): void {

    }

    onNoClick(): void {
        this.dialogRef.close();
    }

}
