import { Component, OnInit, Output, EventEmitter, Input, SimpleChanges } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';

@Component({
  selector: 'app-dft-date-picker',
  templateUrl: './dft-date-picker.component.html',
  styleUrls: ['./dft-date-picker.component.scss']
})

export class DftDatePickerComponent implements OnInit {

  constructor() { }

  date = new FormControl(new Date());

  @Output() valueChange = new EventEmitter();
  @Input() _width : any;
  @Input() _label : any;
  fechaSeleccionada = ""

  serializedDate = new FormControl((new Date()).toISOString());

  ngOnInit(): void {
    this.obtenerFecha()
    console.log(this._width)
  }

  obtenerFecha(){
    this.fechaSeleccionada = this.date.value;
    this.valueChange.emit(this.fechaSeleccionada);
  }

}
