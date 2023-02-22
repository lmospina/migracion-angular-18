import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-listar-productos',
  templateUrl: './listar-productos.component.html',
  styleUrls: ['./listar-productos.component.scss']
})
export class ListarProductosComponent implements OnInit {

  step: number = 0;
  // titulos = {
  //   mvmientos: 'Movimientos',
  //   hmlgcion_Prdctos: 'Homologacion productos',
  //   cnsltar_Exstncias: 'Consultar Existencias'
  // }
  titulos = ['Movimientos', 'Homologacion productos', 'Consultar Existencias']

  selected = new FormControl(0);

  constructor() { }

  ngOnInit(): void {
    this.selected.setValue(this.titulos.length - 1);
    console.log("Step -------------------- ", this.selected.value);
    
  }

}
