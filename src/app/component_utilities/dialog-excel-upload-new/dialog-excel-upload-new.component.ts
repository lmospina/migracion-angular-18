import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
//import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';

@Component({
  selector: 'app-dialog-excel-upload-new',
  templateUrl: './dialog-excel-upload-new.component.html',
  styleUrls: ['./dialog-excel-upload-new.component.scss']
})
export class DialogExcelUploadNewComponent implements OnInit {

    constructor(
        public dialogRef: MatDialogRef<DialogExcelUploadNewComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ) {

    }

    onNoClick(): void {
        this.dialogRef.close();
    }

    ngOnInit(): void {
    }

}
