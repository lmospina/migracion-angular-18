import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-auditar-pedidos',
  templateUrl: './auditar-pedidos.component.html',
  styleUrls: ['./auditar-pedidos.component.scss']
})
export class AuditarPedidosComponent implements OnInit {

    step: number = 0;

    constructor() { }

    ngOnInit(): void {
    }

}
