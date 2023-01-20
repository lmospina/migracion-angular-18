import { Component, OnInit, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dft-select-data',
  templateUrl: './dft-select-data.component.html',
  styleUrls: ['./dft-select-data.component.scss']
})
export class DftSelectDataComponent implements OnInit {

    constructor() { }

    @Output() onValueChange = new EventEmitter();
    @Input() _width = "";
    @Input() _lineHeight = "";
    @Input() _block = "";
    @Input() data = [];
    @Input() value = null;
    @Input() label = "Seleccionar";

    opcionSeleccionada = "";

    ngOnInit(): void {

    }

    obtenerOpcionSeleccionada(opcion){
      //console.log('opcion  111 ================', opcion);
      this.opcionSeleccionada = opcion;
      this.onValueChange.emit(this.opcionSeleccionada);
    }

}
