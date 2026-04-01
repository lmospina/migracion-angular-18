import { Component, OnInit, Inject, Input } from '@angular/core';
import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-dialog-confirmacion',
  templateUrl: './dialog-confirmacion.component.html',
  styleUrls: ['./dialog-confirmacion.component.scss']
})
export class DialogConfirmacionComponent implements OnInit {

    @Input() title: any;
    @Input() mensaje: any;
    @Input() _quitarBotones: boolean = true;
    @Input() esHtml: boolean = false;

    @Input() get quitarBotones(): boolean {
        return this._quitarBotones;
    }

    set quitarBotones(value: boolean) {
        this._quitarBotones = value;
    }

    constructor(
        public dialogRef: MatDialogRef<DialogConfirmacionComponent>,
        @Inject(MAT_DIALOG_DATA) public info: any,
        public sanitizer: DomSanitizer
    ) { }

    ngOnInit(): void {

    }

    onNoClick(): void {
        this.dialogRef.close();
    }

}
