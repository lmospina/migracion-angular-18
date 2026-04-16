import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
//import {MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef} from '@angular/material/legacy-dialog';
import { Inject } from '@angular/core';

@Component({
  selector: 'app-dft-alert-message-one-btn',
  templateUrl: './dft-alert-message-one-btn.component.html',
  styleUrls: ['./dft-alert-message-one-btn.component.scss']
})
export class DftAlertMessageOneBtnComponent implements OnInit {

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialogRef: MatDialogRef<DftAlertMessageOneBtnComponent>
  ) {

  }

  titulo = "titulo de ejemplo";
  mensaje = "mensaje de ejemplo"
  buttonCancel = false;
  buttonConfirm = false;
  buttonInfo = true;

  ngOnInit(): void {
    this.titulo = this.data.titulo;
    this.mensaje = this.data.mensaje;
    this.buttonCancel = this.data.buttons.cancel;
    this.buttonConfirm = this.data.buttons.confirm;
    this.buttonInfo = this.data.buttons.info;
  }

  closeModal(status: string){
    this.refresh();
    this.dialogRef.close(status);
  }

  refresh(): void {
    window.location.reload();
  }

}
