import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog'; //Angular 15
//import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';

@Component({
  selector: 'app-dialog-xml-upload',
  templateUrl: './dialog-xml-upload.component.html',
  styleUrls: ['./dialog-xml-upload.component.scss']
})
export class DialogXmlUploadComponent implements OnInit {

    constructor(
        public dialogRef: MatDialogRef<DialogXmlUploadComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ) {

    }

    onNoClick(): void {
        this.dialogRef.close();
    }

    ngOnInit(): void {
    }

}
