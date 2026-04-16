import { Component, OnInit, Inject,  } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog} from '@angular/material/legacy-dialog';


@Component({
  selector: 'app-dialog-confirm',
  templateUrl: './dialog-confirm.component.html',
  styleUrls: ['./dialog-confirm.component.css']
})
export class DialogConfirmaCuotaComponent implements OnInit {

  constructor(
    private dialogRef: MatDialogRef<DialogConfirmaCuotaComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { cuotaModeradora: string }
  ) { }

  ngOnInit() {
  }

  confirm() {
    this.dialogRef.close(true);
  }

}
