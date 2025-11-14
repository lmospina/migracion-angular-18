import { Component, OnInit, Inject } from '@angular/core';
import {MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';

@Component({
  selector: 'app-dialog-facturacion-grupal',
  templateUrl: './dialog-facturacion-grupal.component.html',
  styleUrls: ['./dialog-facturacion-grupal.component.scss']
})
export class DialogFacturacionGrupalComponent implements OnInit {

  constructor(
      public dialogRef: MatDialogRef<DialogFacturacionGrupalComponent>,
      @Inject(MAT_DIALOG_DATA) public info: any,
  ) { }

  ngOnInit(): void {
  }

}
