import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-administracion-pedidos-farmacias',
  templateUrl: './administracion-pedidos-farmacias.component.html',
  styleUrls: ['./administracion-pedidos-farmacias.component.scss']
})
export class AdministracionPedidosFarmaciasComponent implements OnInit {

    step: number = 0;

    constructor() { }

    ngOnInit(): void {
  }

}
