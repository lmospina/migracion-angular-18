import { Component, OnInit, Output, EventEmitter, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatFormFieldAppearance } from '@angular/material/form-field';
//import { MatLegacyFormFieldAppearance as MatFormFieldAppearance } from '@angular/material/legacy-form-field';

@Component({
  selector: 'app-dft-time-picker',
  templateUrl: './dft-time-picker.component.html',
  styleUrls: ['./dft-time-picker.component.scss']
})

export class DftTimePickerComponent implements OnInit, OnChanges {
  // time = new FormControl(new Date());
  time: FormControl = new FormControl('');
  @Output() timeChange = new EventEmitter<string>();
  @Input() _width: any;
  @Input() _label: any;
  @Input() inputDisabled: boolean = false;
  @Input() appearance: MatFormFieldAppearance; // Propiedad que indica la apariencia a utilizar
  @Input() horaSeleccionada: string = ""; // Propiedad para almacenar la fecha seleccionada
  aparienciaPredeterminada: MatFormFieldAppearance = 'outline';
  //aparienciaPredeterminada: MatFormFieldAppearance = 'standard'; //Angular 14

  ngOnInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.horaSeleccionada && changes.horaSeleccionada.currentValue) {
      this.time.setValue(changes.horaSeleccionada.currentValue)
    }
  }

  //Angular 15
  obtenerApariencia(): MatFormFieldAppearance {
    return 'outline'; // Los nuevos solo aceptan 'fill' o 'outline'
  }

  /*Angular 14
  obtenerApariencia(): MatFormFieldAppearance {
    return this.appearance || this.aparienciaPredeterminada;
  }*/

  onTimeChange(event): void {
    this.timeChange.emit(event);
  }

}
