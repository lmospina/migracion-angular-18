import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-listar-productos',
  templateUrl: './listar-productos.component.html',
  styleUrls: ['./listar-productos.component.scss']
})
export class ListarProductosComponent implements OnInit {

  titulos = ['Movimientos', 'Homologacion productos', 'Consultar Existencias', 'Parametrizacion Productos Torres']
  index: any = 0;
  tabs: any[] = [];

  constructor() { }

  ngOnInit(): void {
    this.tabs.push({ index: 0, title: 'Movimientos', tabKey: 'step1' });
    this.tabs.push({ index: 1, title: 'Homologacion productos', tabKey: 'step2' });
    this.tabs.push({ index: 2, title: 'Consultar Existencias', tabKey: 'step3' });
    this.tabs.push({ index: 3, title: 'Parametrizacion Productos Torres', tabKey: 'step4' });
  }

  tabChange(event) {
    const tab = this.tabs[event.index];
    this.index = event.index
  }

}
