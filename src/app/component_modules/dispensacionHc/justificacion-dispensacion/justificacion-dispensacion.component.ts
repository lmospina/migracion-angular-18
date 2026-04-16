import { Component, OnInit, Inject, ElementRef, ViewChild, AfterViewInit  } from '@angular/core';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { DispensarFormulaDetalleComponent } from '../dispensar-formula-detalle/dispensar-formula-detalle.component';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import Tabla from '../../../helpers_g/tabla';

@Component({
  selector: 'app-justificacion-dispensacion',
  templateUrl: './justificacion-dispensacion.component.html',
  styleUrls: ['./justificacion-dispensacion.component.scss']
})
export class JustificacionDispensacionComponent implements OnInit, AfterViewInit {

  @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
  opened_: any;

  tipoObservacion = [
    {id:'2', descripcion: 'No reclama'},
    {id:'4', descripcion: 'Error al formular'},
    {id:'3', descripcion: 'Confrontado formula'},
    {id:'5', descripcion: 'Reembolso'},
    {id:'6', descripcion: 'Revaloracion Medica'}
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

  async ngOnInit(): Promise<void> {
    console.log("veamos esea data en JustificacionDispensacionComponent >>>>>>>>>>> ", this.data);

    await this.inicializarTablapendiente();
    await this.ngAfterViewInit();
  }

  inicializarTablapendiente() {

    let width = 150;
    let columns: any = [
      { name: 'Descripcion', prop: 'descripcion', porcent: 100}

    ];
    this.colums.cols = columns;
    console.log('this.colums.cols', this.colums.cols);
  }

  ngAfterViewInit(): void {
    const item = this.my_table_.nativeElement;
    console.log("item >>> ", item);

    new ResizeObserver((entries) => {
        this.colums.columns = this.tabla.responseTabla(this.colums.cols, entries);
    }).observe(item);
}

}
