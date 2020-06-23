import { Component, OnInit, Output, Input, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dft-select',
  templateUrl: './dft-select.component.html',
  styleUrls: ['./dft-select.component.scss']
})
export class DftSelectComponent implements OnInit {

  constructor() { }

  @Output() onValueChange = new EventEmitter();
  @Input() _width = ""

  opcionSeleccionada = "";

  data: any[] = [
    {value: 'steak-0', viewValue: 'Steak'},
    {value: 'pizza-1', viewValue: 'Pizza'},
    {value: 'tacos-2', viewValue: 'Tacos'}
  ];

  ngOnInit(): void {
  }

  obtenerOpcionSeleccionada(opcion){
    this.opcionSeleccionada = opcion.name;
    this.onValueChange.emit(this.opcionSeleccionada);
  }

}
