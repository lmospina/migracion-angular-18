import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';

@Component({
  selector: 'app-dialog-factura',
  templateUrl: './dialog-factura.component.html',
  styleUrls: ['./dialog-factura.component.scss']
})
export class DialogFacturaComponent implements OnInit {

    constructor(
        public dialogRef: MatDialogRef<DialogFacturaComponent>,
        @Inject(MAT_DIALOG_DATA) public info: any,
    ) { }

    ngOnInit(): void {
    }

}
