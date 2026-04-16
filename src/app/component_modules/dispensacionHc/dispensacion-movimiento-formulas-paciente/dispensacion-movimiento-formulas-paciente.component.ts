import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from '../../../helpers_g/tabla';
import { DispensarFormulaDetalleComponent } from '../dispensar-formula-detalle/dispensar-formula-detalle.component';

@Component({
  selector: 'app-dispensacion-movimiento-formulas-paciente',
  templateUrl: './dispensacion-movimiento-formulas-paciente.component.html',
  styleUrls: ['./dispensacion-movimiento-formulas-paciente.component.scss']
})
export class DispensacionMovimientoFormulasPacienteComponent implements OnInit {

listamovimientoFormulasPaciente: any = [];

  colums: any = { ...this.tabla.columnas };
  loading = false;
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public tabla: Tabla,
    private dialogRef: MatDialogRef<DispensarFormulaDetalleComponent>,
    private service: DispensarFormulangService,
    private _snackBar: SnackBarService,

  ) { }

  async consultarMovimientoFormulasPaciente ()
  {
    this.loading = true;
    var obj = {
      tipoPacienteId: this.data.tipo_id_paciente,
      pacienteId: this.data.paciente_id,
    }
    let listaMovimientoFormulasPaciente = await this.service.get('consultarMovimientoFormulasPaciente', obj);

    this.loading = false;
    if (this._snackBar.valError(listaMovimientoFormulasPaciente)) return;
     console.log("enserio > listadoFormulas %%%%%%%%%%%%%% ", listaMovimientoFormulasPaciente);

    this.listamovimientoFormulasPaciente = listaMovimientoFormulasPaciente.payload;
    this.inicializarTablapendiente()
  }


  onClose(data = null) {
    this.dialogRef.close(data);
  }

  ngOnInit(): void {
    this.consultarMovimientoFormulasPaciente();
  }

  inicializarTablapendiente() {

    let width = 150;
    let columns: any = [
      { name: 'Modulo', prop: 'formulacion',  width: 160  },
      { name: 'Codigo', prop: 'codigo_producto',  width: 160  },
      { name: 'Descripcion', prop: 'descripcion',  width: 160  },
      { name: 'Cant', prop: 'unidades',  width: 160  },
      { name: 'Formula', prop: 'no_formula',  width: 160  },
      { name: 'Farmacia', prop: 'razon_social',  width: 160  },
      { name: 'Usuario', prop: 'nombre',  width: 160  },
      { name: 'Fecha', prop: 'fecha_registro',  width: 160  },

    ];
    this.colums.cols = columns;
    console.log('this.colums.cols', this.colums.cols);
  }

}
