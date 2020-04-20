import { Component, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-dft-select',
  templateUrl: './dft-select.component.html',
  styleUrls: ['./dft-select.component.scss']
})
export class DftSelectComponent implements OnInit {

  constructor() { }

  @Output() onValueChange = new EventEmitter();
  opcionSeleccionada = "";

  data: any[] = [
    {value: 'steak-0', viewValue: 'Steak'},
    {value: 'pizza-1', viewValue: 'Pizza'},
    {value: 'tacos-2', viewValue: 'Tacos'}
  ];

  ngOnInit(): void {
  }

  obtenerOpcionSeleccionada(opcion){
    this.opcionSeleccionada = opcion;
    this.onValueChange.emit(this.opcionSeleccionada);
    console.log("desde el select: ",this.opcionSeleccionada);
  }

}
