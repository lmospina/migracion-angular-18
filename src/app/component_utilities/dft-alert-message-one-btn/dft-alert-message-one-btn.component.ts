import { Component, OnInit } from '@angular/core';
import {MAT_DIALOG_DATA} from '@angular/material/dialog';
import { Inject } from '@angular/core';

@Component({
  selector: 'app-dft-alert-message-one-btn',
  templateUrl: './dft-alert-message-one-btn.component.html',
  styleUrls: ['./dft-alert-message-one-btn.component.scss']
})
export class DftAlertMessageOneBtnComponent implements OnInit {

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { 
    
  }

  titulo = "titulo de ejemplo";
  mensaje = "mensaje de ejemplo"

  ngOnInit(): void {
    this.titulo = this.data.titulo;
    this.mensaje = this.data.mensaje;
  }

}
