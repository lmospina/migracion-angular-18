import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-asignar-pedidos',
  templateUrl: './asignar-pedidos.component.html',
  styleUrls: ['./asignar-pedidos.component.scss']
})
export class AsignarPedidosComponent implements OnInit {

    step: number = 0;

    constructor() { }

    ngOnInit(): void {

    }

}
