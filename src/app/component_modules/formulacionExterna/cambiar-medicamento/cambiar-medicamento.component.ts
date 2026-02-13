import { Component, Inject, OnInit } from '@angular/core';
import Tabla from 'src/app/helpers_g/tabla';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormulacionExternaPendientesComponent } from '../formulacion-externa-pendientes/formulacion-externa-pendientes.component';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';

@Component({
    selector: 'app-cambiar-medicamento',
    templateUrl: './cambiar-medicamento.component.html',
    styleUrls: ['./cambiar-medicamento.component.scss']
})
export class CambiarMedicamentoComponent implements OnInit {

    productos: any = [];
    loading = false;

    page = {
        number: 1,
        limit: 17,
        count: 34,
        offset: 0,
    };
    constructor(
        public tabla: Tabla,
        private service: FormulacionExternaService,
        private _snackBar: SnackBarService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private dialogRef: MatDialogRef<FormulacionExternaPendientesComponent>,
        public _dialog: NgDialogAnimationService,


    ) { }

    async buscarProductosPorPrincipioActivo() {
        this.loading = true;
        var obj = {
            principio_activo: this.data.medicamentoACambiar.principio_activo,
            pagina: this.page.number,
        }
        let productosPorPrincipioActivo = await this.service.get('buscarProductosPorPrincipioActivo', obj);
        console.log(" productosPorPrincipioActivo >>>>> ", productosPorPrincipioActivo);
        if (this._snackBar.valError(productosPorPrincipioActivo)) return;
        this.productos = productosPorPrincipioActivo.payload;
        this.loading = false;
        this.inicializarTabla();
    }

    async consultarMedicamentoDespachado(row) {
        var obj = {
            numero_formula: this.data.numero_formula,
            esm_pendiente_dispensacion_id: this.data.medicamentoACambiar.esm_pendiente_dispensacion_id,
            codigo_cambiar: this.data.medicamentoACambiar.codigo_producto,
            codigo_medicamento: row.codigo_producto,
        }
        let medicamentoFormula = await this.service.get('consultarMedicamentoFormula', obj);
        console.log(medicamentoFormula)
        if (medicamentoFormula.payload?.length > 0) {
            this._snackBar.open("La formula ya cuenta con el medicamento seleccionado.", "w");
        } else {
            this.cambiarCodigoMedicamento(obj)
        }
    }

    async cambiarCodigoMedicamento(obj) {
        console.log("obj en cambiarCodigoMedicamento >>>>", obj);
        const dialogRef = await this._dialog.open(DialogConfirmarComponent, { data: { title: '¿Confirmar?', mensaje: '¿Desea cambiar el medicamento?' } });
        dialogRef.afterClosed().subscribe(async result => {
            if (result === true) {
                let cambiarCodigoPendiente = await this.service.post('cambiarCodigoPendiente', obj);
                console.log(" productosPorPrincipioActivo >>>>> ", cambiarCodigoPendiente);
                if (this._snackBar.valError(cambiarCodigoPendiente)) return;
                this._snackBar.open("Se realizó el cambio del medicamento.", "s");
                this.onClose();
            }
        })
    }

    onClose(data = false) {
        this.dialogRef.close(data);
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        await this.buscarProductosPorPrincipioActivo();
    }

    ngOnInit(): void {
        this.buscarProductosPorPrincipioActivo();
    }

    /********************** INICIA CODIGO TABLA **********************/

    colums: any = { ...this.tabla.columnas };
    inicializarTabla() {
        var columns = [
            { name: 'Codigo producto', prop: 'codigo_producto', width: 300 },
            { name: 'Descripcion', prop: 'descripcion', width: 500 },
            { name: 'Existencia', prop: 'existencia', width: 300 },
            { name: 'Molecula', prop: 'molecula', width: 500 },
            { name: 'opciones', prop: '', width: 150 },
        ];
        this.colums.cols = columns;

    }

}
