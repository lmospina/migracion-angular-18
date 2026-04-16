import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from '../../../helpers_g/tabla';
import { DispensarFormulaDetalleComponent } from '../dispensar-formula-detalle/dispensar-formula-detalle.component';

@Component({
  selector: 'app-ventana-dispensacion',
  templateUrl: './ventana-dispensacion.component.html',
  styleUrls: ['./ventana-dispensacion.component.scss']
})

/**
 * modulo creado para abrir todas las ventanas informativas de HC
 */
export class VentanaDispensacionComponent implements OnInit {

  titulo: string = '';
  datos: any = [];
  despachados: any = [];
  loading = false;
  colums: any = { ...this.tabla.columnas };

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public tabla: Tabla,
    private dialogRef: MatDialogRef<DispensarFormulaDetalleComponent>,
    private service: DispensarFormulangService,
    private _snackBar: SnackBarService,
  ) { }

  ngOnInit(): void {

    this.titulo = this.data.titulo;
    this.datos=this.data.data;

    switch (this.data.main) {
      case "detalle-dispensacion":
        this.despachados = this.datos.dispensados;
        break;

      default:
        break;
    }
    this.tabla.resizeTable(200);
    this.inicializarTablapendiente();

  }

  inicializarTablapendiente() {

    let width = 150;
    let columns: any = [
      { name: 'Codigo Formulado', prop: 'codigoProducto',  width: 160  },
      { name: 'Codigo Despachado', prop: 'codigoProductoDespachado',  width: 160  },
      { name: 'Cantidad Despachada', prop: 'cantidadDespachada',  width: 160  },
      { name: 'Lote', prop: 'lote',  width: 160  },
      { name: 'Fecha Vencimiento', prop: 'fecha_vencimiento',  width: 160  },
      { name: 'Cantidad Total', prop: 'cantidadTotal',  width: 160  },
      { name: 'Costo', prop: 'costo',  width: 160  },


    ];
    this.colums.cols = columns;
    console.log('this.colums.cols', this.colums.cols);
  }

  cerrar() {

    this.dialogRef.close();
  }

}
