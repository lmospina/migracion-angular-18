import { Component, OnInit, Output, EventEmitter, Input, SimpleChanges, OnChanges } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import Fecha from '../../helpers_g/fecha';
import { MatFormFieldAppearance } from '@angular/material/form-field';

@Component({
  selector: 'app-dft-date-picker',
  templateUrl: './dft-date-picker.component.html',
  styleUrls: ['./dft-date-picker.component.scss']
})

export class DftDatePickerComponent implements OnInit, OnChanges {
  constructor(private fecha: Fecha) { } // Inyectar el servicio Fecha en el constructor

  // Crear una instancia de FormControl y asignarla a la propiedad 'date'
  date = new FormControl(new Date());
  aparienciaPredeterminada: MatFormFieldAppearance = 'standard';

  @Output() valueChange = new EventEmitter<string>(); // Crear un EventEmitter para emitir el valor de la fecha seleccionada
  @Input() _width: any; // Propiedad de ancho del componente (puede ser de cualquier tipo)
  @Input() _label: any; // Propiedad de etiqueta del componente (puede ser de cualquier tipo)
  @Input() _typeFecha: string; // Propiedad que indica el tipo de fecha a utilizar
  @Input() appearance: MatFormFieldAppearance; // Propiedad que indica la apariencia a utilizar 
  @Input() fechaSeleccionada: string = ""; // Propiedad para almacenar la fecha seleccionada
  @Input() inputDisabled: boolean = false;
  

  ngOnInit(): void {
    console.log("ngOnInit fechaSeleccionada ------------------------ ", this.fechaSeleccionada);

    if (this.fechaSeleccionada != '' && this.fechaSeleccionada != undefined) {
      // this._appearance = 'fill'; // o cualquier otro valor deseado
      console.log("entra aqui  --------------------- ");
      
    }else{
      console.log("sigue normal ---------------------- ");
      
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
          'A': this.fecha.getFechaActual(),
          '1D1M': this.fecha.getPrimerDiaPrimerMes()
        };
        _date = fechas[this._typeFecha];
    
        // Actualización: Vaciar la propiedad fechaSeleccionada para que el input esté vacío
        // this.fechaSeleccionada = "";
    
        // Si no se ha seleccionado una fecha, se establece el valor predeterminado (_date o nueva fecha actual)
        this.date.setValue(_date || new Date());
    
        this.obtenerFecha(); // Llamar al método para obtener la fecha y emitir el evento
      }
    }
      
    
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.fechaSeleccionada && changes.fechaSeleccionada.currentValue) {
      // Si la propiedad fechaSeleccionada cambió y tiene un valor, establece la fecha en el FormControl
      this.date.setValue(new Date(changes.fechaSeleccionada.currentValue));
    }
  }

  obtenerApariencia(): MatFormFieldAppearance {
    return this.appearance || this.aparienciaPredeterminada;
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
    
    console.log("obtenerFecha ----------------------------- ", fecha);
    console.log("obtenerFecha ----------------------------- ", this.date.value);
    // Asignar la nueva fecha seleccionada al componente en el siguiente ciclo de detección de cambios
    setTimeout(() => {
      this.fechaSeleccionada = fecha;
      this.valueChange.emit(fecha);
    }, 0);
  }

}
