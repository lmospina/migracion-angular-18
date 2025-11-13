import { Component, OnInit, Inject,  } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog} from '@angular/material/dialog';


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
