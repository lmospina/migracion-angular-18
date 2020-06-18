import { Component, OnInit, Inject } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { ListarActasComponent } from '../listar-actas.component';

@Component({
  selector: 'app-form-acta-tecnica-recepcion-productos',
  templateUrl: './form-acta-tecnica-recepcion-productos.component.html',
  styleUrls: ['./form-acta-tecnica-recepcion-productos.component.scss']
})
export class FormActaTecnicaRecepcionProductosComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<ListarActasComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  onNoClick(): void {
    this.dialogRef.close();
  }

  ngOnInit(): void {
  }

}
