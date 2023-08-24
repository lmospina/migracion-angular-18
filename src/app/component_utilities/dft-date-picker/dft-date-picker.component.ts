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
  constructor(private fecha: Fecha) { } // Inyectar el servicio Fecha en el constructor

  // Crear una instancia de FormControl y asignarla a la propiedad 'date'
  date = new FormControl(new Date());

  @Output() valueChange = new EventEmitter<string>(); // Crear un EventEmitter para emitir el valor de la fecha seleccionada
  @Input() _width: any; // Propiedad de ancho del componente (puede ser de cualquier tipo)
  @Input() _label: any; // Propiedad de etiqueta del componente (puede ser de cualquier tipo)
  @Input() _typeFecha: string; // Propiedad que indica el tipo de fecha a utilizar
  @Input() fechaSeleccionada: string = ""; // Propiedad para almacenar la fecha seleccionada
  @Input() inputDisabled: boolean = false;

  ngOnInit(): void {
    // let _date: Date;
    // console.log('this._typeFecha', this._typeFecha);
    // let fechas = {
    //   '_fechaInicial': this.fecha.getFechaIncial(),
    //   'I': this.fecha.getFechaIncial(),
    //   'T': this.fecha.getFechaMenosMeses(),
    //   '3M': this.fecha.getFechaMenos3Meses(),
    //   'A': this.fecha.getFechaActual()
    // };
    // _date = fechas[this._typeFecha];

    // if (!this.fechaSeleccionada) {
    //   // Si no se ha seleccionado una fecha, se establece el valor predeterminado (_date o nueva fecha actual)
    //   this.date.setValue(_date || new Date());
    // } else {
    //   // Si hay una fecha seleccionada, se convierte a una instancia de Date y se establece como valor
    //   const parsedDate = new Date(this.fechaSeleccionada);
    //   this.date.setValue(parsedDate);
    // }

    // this.obtenerFecha(); // Llamar al método para obtener la fecha y emitir el evento
    if (this._typeFecha === "vacio" ) {
      // Si _typeFecha está vacío, no se establecerá ninguna fecha en el FormControl
      this.date.setValue(null);
    } else {
      let _date: Date;
      console.log('this._typeFecha', this._typeFecha);
      let fechas = {
        '_fechaInicial': this.fecha.getFechaIncial(),
        'I': this.fecha.getFechaIncial(),
        'T': this.fecha.getFechaMenosMeses(),
        '3M': this.fecha.getFechaMenos3Meses(),
        'A': this.fecha.getFechaActual()
      };
      _date = fechas[this._typeFecha];
  
      // Actualización: Vaciar la propiedad fechaSeleccionada para que el input esté vacío
      this.fechaSeleccionada = "";
  
      // Si no se ha seleccionado una fecha, se establece el valor predeterminado (_date o nueva fecha actual)
      this.date.setValue(_date || new Date());
  
      this.obtenerFecha(); // Llamar al método para obtener la fecha y emitir el evento
    }
  }

  /**
   * Asigna la fecha seleccionada al componente y emite el evento 'valueChange' con la fecha en el formato deseado.
   */
  obtenerFecha() {
    // Obtener la nueva fecha seleccionada del FormControl
    const nuevaFechaSeleccionada = this.date.value;

    // Obtener el mes (se suma 1 ya que los meses se indexan desde 0)
    const mes = nuevaFechaSeleccionada.getMonth() + 1;

    // Crear la fecha en el formato deseado: 'YYYY-MM-DD'
    const fecha = `${nuevaFechaSeleccionada.getFullYear()}-${mes}-${nuevaFechaSeleccionada.getDate()}`;

    // Asignar la nueva fecha seleccionada al componente en el siguiente ciclo de detección de cambios
    setTimeout(() => {
      this.fechaSeleccionada = fecha;
      this.valueChange.emit(fecha);
    }, 0);
  }

}
