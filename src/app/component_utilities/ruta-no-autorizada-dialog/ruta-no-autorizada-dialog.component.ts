import { Component, OnInit, Inject } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { DialogData } from './DialogDataInterface';
import { Router } from '@angular/router';
import  ComunicacionesService  from '../../services/comunicaciones.service';



@Component({
  selector: 'app-ruta-no-autorizada-dialog',
  templateUrl: './ruta-no-autorizada-dialog.component.html',
  styleUrls: ['./ruta-no-autorizada-dialog.component.scss']
})


export class RutaNoAutorizadaDialog implements OnInit {

  dialog = false;
  // emCuBg = false;


  constructor(
    public dialogRef: MatDialogRef<RutaNoAutorizadaDialog>,
    private router: Router,
    private comunicacionesService: ComunicacionesService,
    @Inject(MAT_DIALOG_DATA) public data: DialogData) {}

  irAlDashboard(){
    this.dialogRef.close();
    this.router.navigate(['home/#/Dashboard']);
    //console.log("redirected!!!");
    //this.dialogRef.close();
  }

  cambiarDeUsuario(){
    this.dialogRef.close();
    this.comunicacionesService.logoutExitoso();
    //console.log("logout done!!!");
  }

  ngOnInit(): void {
    if (localStorage.getItem('data') != null) {
      this.dialog = true;
    }
  }

}
