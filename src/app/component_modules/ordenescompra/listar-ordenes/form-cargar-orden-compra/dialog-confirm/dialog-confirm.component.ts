import { Component, OnInit, Inject,  } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog} from '@angular/material/dialog';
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