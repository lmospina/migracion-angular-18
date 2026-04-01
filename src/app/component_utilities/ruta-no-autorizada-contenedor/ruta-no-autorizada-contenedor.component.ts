import { Component, OnInit, Inject } from '@angular/core';
import {MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA} from '@angular/material/legacy-dialog';
import { RutaNoAutorizadaDialog } from '../ruta-no-autorizada-dialog/ruta-no-autorizada-dialog.component';


@Component({
  selector: 'app-ruta-no-autorizada-contenedor',
  templateUrl: './ruta-no-autorizada-contenedor.component.html',
  styleUrls: ['./ruta-no-autorizada-contenedor.component.scss']
})

export class RutaNoAutorizadaContenedor implements OnInit {

  animal: string = '';
  name: string = '';

  constructor(public dialog: MatDialog) {}

  openDialog(): void {
    const dialogRef = this.dialog.open(RutaNoAutorizadaDialog, {
      width: '350px',
      data: {name: this.name, animal: this.animal},
      disableClose: true
    });

    dialogRef.afterClosed().subscribe(result => {
      //console.log('The dialog was closed');
      this.animal = result;
    });
  }

  ngOnInit(): void {
    this.openDialog();
  }

}

