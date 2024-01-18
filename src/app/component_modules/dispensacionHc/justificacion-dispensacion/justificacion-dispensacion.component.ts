import { Component, OnInit, Inject } from '@angular/core';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { DispensarFormulaDetalleComponent } from '../dispensar-formula-detalle/dispensar-formula-detalle.component';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import Tabla from '../../../helpers_g/tabla';

@Component({
  selector: 'app-justificacion-dispensacion',
  templateUrl: './justificacion-dispensacion.component.html',
  styleUrls: ['./justificacion-dispensacion.component.scss']
})
export class JustificacionDispensacionComponent implements OnInit {

  tipoObservacion = [
    // { id: '0', descripcion: "Entrega tarde"},
    // { id: '1', descripcion: "Aumento de dosis"},
    // { id: '2', descripcion: "No cumple el tiempo de tratamiento"}
    { descripcion: 'No reclama', id: '2' },
    { descripcion: 'Error al formular', id: '4' },
    { descripcion: 'Confrontado formula', id: '3' }
  ];
  Observacion: any = [];


  colums: any = { ...this.tabla.columnas };

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private service: DispensarFormulangService,
    private _snackBar: SnackBarService,
    private dialogRef: MatDialogRef<DispensarFormulaDetalleComponent>,
    public tabla: Tabla,


  ) { }

  asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    this[model] = event;
  }

  async descartarProductoPendiente()
  {

    console.log("this.Observacion.isEmpty >>> ", this.Observacion.length );
    
    if (this.Observacion.length == 0) {

      this._snackBar.valError({ error: true, msg: "seleccione una opcion." });
      return;
    }
    console.log("observacion == ", this.Observacion);

    var obj = {
      evolucion_id: this.data.evolucion_id,
      identificadorProductoPendiente: this.data.hc_pendiente_dispensacion_id,
      tipoJustificacion: this.Observacion.id
    }

    let listadoTipoDocumento = await this.service.post('descartarProductoPendiente', obj);

    console.log("veamos que hay en el descartarProductoPendiente >>>> ", listadoTipoDocumento);
    if (this._snackBar.valError(listadoTipoDocumento)) return;
    // this.listaTipoDocumento = listadoTipoDocumento.payload;   
    this.onClose()
  }
 
  onClose(data = null) {
    this.dialogRef.close(data);
  }

  ngOnInit(): void {
    console.log("veamos esea data en JustificacionDispensacionComponent >>>>>>>>>>> ", this.data);
    
    this.inicializarTablapendiente();
  }

  inicializarTablapendiente() {

    let width = 150;
    let columns: any = [
      { name: 'Descripcion', prop: 'descripcion',   widthPercent: 100  },
      
    ];

    const totalWidth = parseInt(this.tabla.administrarColumnas.width_tabla, 10);

    // Calcula y asigna el ancho de cada columna en píxeles
    columns.forEach(col => {
      col.width = (col.widthPercent / 100) * totalWidth;
    });

    this.colums.cols = columns;
    console.log('this.colums.cols', this.colums.cols);
  }

}
