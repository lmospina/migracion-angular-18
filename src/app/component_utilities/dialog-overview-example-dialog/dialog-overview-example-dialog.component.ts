import { Component, OnInit, Inject } from '@angular/core';
import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
import { DialogData } from './DialogDataInterface';
import { Router } from '@angular/router';
import { WsLoginService } from "../../services/user/ws-login.service";


@Component({
  selector: 'app-dialog-overview-example-dialog',
  templateUrl: './dialog-overview-example-dialog.component.html',
  styleUrls: ['./dialog-overview-example-dialog.component.scss']
})


export class DialogOverviewExampleDialogComponent implements OnInit {

  constructor(
    public dialogRef: MatDialogRef<DialogOverviewExampleDialogComponent>,
    private router: Router,
    private WsLoginService: WsLoginService,
    @Inject(MAT_DIALOG_DATA) public data: DialogData) {}

  irAlDashboard(){
    this.dialogRef.close();
    this.router.navigate(['home/#/Dashboard']);
    console.log("redirected!!!");
    //this.dialogRef.close();
  }

  cambiarDeUsuario(){
    this.dialogRef.close();
    this.WsLoginService.logout();
    console.log("logout done!!!");
  }

  ngOnInit(): void {
    
  }

}
