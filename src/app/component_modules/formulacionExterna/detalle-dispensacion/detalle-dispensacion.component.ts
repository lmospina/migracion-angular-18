import { Component, Inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import Tabla from 'src/app/helpers_g/tabla';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { DispensarFormulaDetalleComponent } from '../../dispensacionHc/dispensar-formula-detalle/dispensar-formula-detalle.component';
import { global } from '../../../helpers_g/global';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { DispensarAutorizaDispensacionExternaComponent } from '../dispensar-autoriza-dispensacion-externa/dispensar-autoriza-dispensacion-externa.component';
import { FormulacionExternaPendientesComponent } from '../formulacion-externa-pendientes/formulacion-externa-pendientes.component';

@Component({
    selector: 'app-detalle-dispensacion',
    templateUrl: './detalle-dispensacion.component.html',
    styleUrls: ['./detalle-dispensacion.component.scss']
})
export class DetalleDispensacionComponent implements OnInit {

    productos: any = [];

    colums: any = { ...this.tabla.columnas };

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        public tabla: Tabla,
        private dialogRef: MatDialogRef<DetalleDispensacionComponent>,
    ) { }

    onClose(data = null) {
        this.dialogRef.close(data);
    }

    ngOnInit(): void {
        console.log("this.data >>>>> ", this.data);
        this.productos = this.data.despachados
        this.tabla.resizeTable(300);
        this.inicializarTabla();
    }


    inicializarTabla() {
        // let width = 150;
        let columns: any = [];

        columns = [
            { name: 'Codigo Despachado', prop: 'cod_producto_despachado', width: 350 },
            { name: 'Fecha Dispensacion', prop: 'fecha_dispensacion', width: 450 },
            { name: 'Cantidad Despachada', prop: 'cantidad_despachada', width: 350 },
            { name: 'Cantidad Total', prop: 'cantidad_total', width: 350 },
            { name: 'Lote', prop: 'lote', width: 350 },
            { name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 350 },
            { name: 'Costo', prop: 'costo', width: 250 },
        ];
        this.colums.cols = columns;
    }

}
