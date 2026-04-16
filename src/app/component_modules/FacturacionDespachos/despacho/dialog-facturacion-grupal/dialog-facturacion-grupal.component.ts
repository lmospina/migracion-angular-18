import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import {MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';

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
