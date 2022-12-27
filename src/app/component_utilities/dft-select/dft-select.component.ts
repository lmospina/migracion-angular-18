import { Component, OnInit, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dft-select',
  templateUrl: './dft-select.component.html',
  styleUrls: ['./dft-select.component.scss']
})
export class DftSelectComponent implements OnInit {

  constructor() { }

  @Output() onValueChange = new EventEmitter();
  @Input() _width = "";
  @Input() _lineHeight = "";
  @Input() _block = "";
  @Input() data = [];
  @Input() label = "Seleccionar";

  opcionSeleccionada = "";

  data_demo: any[] = [
    {value: 'steak-0', viewValue: 'Steak__'},
    {value: 'pizza-1', viewValue: 'Pizza'},
    {value: 'tacos-2', viewValue: 'Tacos'}
  ];

  ngOnInit(): void {
    //this.data = this.data_demo;
  }

  obtenerOpcionSeleccionada(opcion){
    console.log('opcion ================', opcion);
    this.opcionSeleccionada = opcion;
    this.onValueChange.emit(this.opcionSeleccionada);
  }

}
