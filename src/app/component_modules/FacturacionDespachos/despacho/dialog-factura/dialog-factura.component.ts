import { Component, OnInit, Inject } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';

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
