import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';  //Angular 15
//import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';

@Component({
  selector: 'app-dialog-confirmar',
  templateUrl: './dialog-confirmar.component.html',
  styleUrls: ['./dialog-confirmar.component.scss']
})
export class DialogConfirmarComponent implements OnInit {

    constructor(
        public dialogRef: MatDialogRef<DialogConfirmarComponent>,
        @Inject(MAT_DIALOG_DATA) public info: any,
        ) {
            console.log('DialogConfirmarComponent ********************************', info.codigo_producto, info);
            console.log('DialogConfirmarComponent >>>>>>>>>>>>>>>>>>>>>>', info);
        }

        onNoClick(): void {
            this.dialogRef.close();
        }

  ngOnInit(): void {
  }

}
