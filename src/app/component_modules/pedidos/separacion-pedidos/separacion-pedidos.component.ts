import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-separacion-pedidos',
  templateUrl: './separacion-pedidos.component.html',
  styleUrls: ['./separacion-pedidos.component.scss']
})
export class SeparacionPedidosComponent implements OnInit {

    step: number = 0;

    constructor() { }

    ngOnInit(): void {
    }

}
