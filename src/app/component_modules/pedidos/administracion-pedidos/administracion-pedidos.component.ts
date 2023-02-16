import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-administracion-pedidos',
  templateUrl: './administracion-pedidos.component.html',
  styleUrls: ['./administracion-pedidos.component.scss']
})
export class AdministracionPedidosComponent implements OnInit {

  constructor() { }

  step: number = 0;

  ngOnInit(): void {
  }

  setValue($event) {
    console.log('$event', $event);
    console.log('step', this.step);
  }

}
