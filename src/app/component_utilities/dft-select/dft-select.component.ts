import { Component, OnInit, Output, Input, EventEmitter, SimpleChanges } from '@angular/core';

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
  @Input() value = '';
  @Input() disabled: boolean = false;

  opcionSeleccionada = "";

  data_demo: any[] = [
    {value: 'steak-0', viewValue: 'Steak__'},
    {value: 'pizza-1', viewValue: 'Pizza'},
    {value: 'tacos-2', viewValue: 'Tacos'}
  ];

  ngOnInit(): void {
    //this.data = this.data_demo;
    this.establecerOpcionSeleccionadaPorDefecto();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.value && this.data && this.data.length > 0) {
      this.establecerOpcionSeleccionadaPorDefecto();
    }
  }

  obtenerOpcionSeleccionada(opcion){
    console.log('opcion ================', opcion);
    this.opcionSeleccionada = opcion;
    this.onValueChange.emit(this.opcionSeleccionada);
  }

  establecerOpcionSeleccionadaPorDefecto() {
    if (this.value) {
      const opcionPorDefecto = this.data.find(item => item.value === this.value);
      if (opcionPorDefecto) {
        this.opcionSeleccionada = opcionPorDefecto.value;
      }
    }
  }

}
