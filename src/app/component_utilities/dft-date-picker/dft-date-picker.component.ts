import { Component, OnInit, Output, EventEmitter, Input, SimpleChanges } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import Fecha from '../../helpers_g/fecha';

@Component({
  selector: 'app-dft-date-picker',
  templateUrl: './dft-date-picker.component.html',
  styleUrls: ['./dft-date-picker.component.scss']
})

export class DftDatePickerComponent implements OnInit {

  constructor(private fecha: Fecha) { }

  date = new FormControl(new Date());

  @Output() valueChange = new EventEmitter();
  @Input() _width : any;
  @Input() _label : any;
  @Input() _typeFecha : string;
  fechaSeleccionada: any = "";

  serializedDate = new FormControl((new Date()).toISOString());

    ngOnInit(): void {
        let _date:Date;
        console.log('this._typeFecha', this._typeFecha);
        let fechas = {
            '_fechaInicial': this.fecha.getFechaIncial(),
            'I': this.fecha.getFechaIncial(),
            'T': this.fecha.getFechaMenosMeses(),
            '3M': this.fecha.getFechaMenos3Meses(),
            'A': this.fecha.getFechaActual()
        };
        _date = fechas[this._typeFecha];

        // if(this._typeFecha === "_fechaInicial")
        //     _date = new Date(new Date().getFullYear(), 0);
        // if(this._typeFecha === "I")
        //     _date = new Date(new Date().getFullYear(), 0);
        // if(this._typeFecha === "T")
        //     _date = new Date(new Date().getFullYear(), 0);
        // else
        //     _date = new Date();
        //this.date = new FormControl(_date);

        this.date = new FormControl(_date || new Date());
        this.obtenerFecha();
    }

  obtenerFecha(){
    //revisar
    this.fechaSeleccionada = this.date.value;
    let mes = this.fechaSeleccionada.getMonth() + 1;
    let fecha = (this.fechaSeleccionada.getFullYear() + '-' + mes + '-' + this.fechaSeleccionada.getDate()).toString();
    // this.fechaSeleccionada = '';
    this.valueChange.emit(fecha);
  }

}
