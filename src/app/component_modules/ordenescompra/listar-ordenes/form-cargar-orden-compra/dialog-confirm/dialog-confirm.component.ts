import { Component, OnInit, Inject,  } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog} from '@angular/material/legacy-dialog';
import { FormCargaOrdenCompra } from '../form-cargar-orden-compra.component'
import {FormBuilder} from '@angular/forms';

@Component({
  selector: 'app-dialog-confirm',
  templateUrl: './dialog-confirm.component.html',
  styleUrls: ['./dialog-confirm.component.css']
})
export class DialogConfirmComponent implements OnInit {

  public fName: string;
  public fIndex: any;

  constructor(private dialogRef: MatDialogRef<DialogConfirmComponent>) { }

  ngOnInit() {
  }

  confirm() {
    this.dialogRef.close(this.fIndex);
  }
  cancel() {
    this.dialogRef.close();
  }

}
