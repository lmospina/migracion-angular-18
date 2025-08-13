import { Component, OnInit, Inject, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatTabGroup } from '@angular/material/tabs';
import { EnFarmacia } from './enFarmacia/en-farmacia.component';
import { IngresarTraslado } from './traslado/ingresar-traslado.component';
import { PedidoBodega } from './pedidoBodega/pedido-bodega.component';
import { Compras } from './compras/compras.component';
import { TrazabilidadPendientesService } from 'src/app/services/trazabilidadPendientes/trazabilidadPendientes.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';

@Component({
    selector: 'app-tramite-pendientes',
    templateUrl: './tramite-pendientes.component.html',
})
export class TramitePendientesComponent implements OnInit {
    @ViewChild('tabGroup') public tabGroup: MatTabGroup
    @ViewChild(EnFarmacia) enFarmacia!: EnFarmacia;
    @ViewChild(IngresarTraslado) ingresarTraslado!: IngresarTraslado;
    @ViewChild(PedidoBodega) pedidoBodega!: PedidoBodega;
    @ViewChild(Compras) compras!: Compras;

    selectedIndex = 0;
    maxIndex = 3;
    objTramite = {};
    isSaving = false;

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private TrazabilidadPendientesService: TrazabilidadPendientesService,
        private _snackBar: SnackBarService,
        private dialogRef: MatDialogRef<TramitePendientesComponent>
    ) { }

    ngOnInit(): void {
    }

    siguienteTab() {
        if (this.selectedIndex < this.maxIndex) {
            this.selectedIndex++;
        }
    }

    anteriorTab() {
        if (this.selectedIndex > 0) {
            this.selectedIndex--;
        }
    }

    preventTabChange(index: number) {
        if (index !== this.selectedIndex) {
            this.selectedIndex = this.selectedIndex;
        }
    }

    async onClicGuardarTramites() {
        if (this.isSaving) return; // Protección extra por si acaso
        this.isSaving = true;

        try {
            await this.guardarTramites();
        } finally {
            this.isSaving = false; // Si quieres que se pueda volver a dar clic después
        }
    }

    async guardarTramites() {

        this.objTramite = {
            codigo_medicamento: this.data.codigo_medicamento,
            formula_id: this.data.formula_id,
            empresa_id_traslado: this.ingresarTraslado.getEmpresaTraslado(),
            prefijo_traslado: this.ingresarTraslado.getPrefijoTraslado(),
            numero_traslado: this.ingresarTraslado.getNumeroTraslado(),
            pedido_duana: this.pedidoBodega.getPedidoDuana(),
            pedido_farmacia: this.pedidoBodega.getPedidoFarmacia(),
            orden_compra: this.compras.getOrdenCompra(),
            en_farmacia: this.enFarmacia.getObservacion()
        }

        let result = await this.TrazabilidadPendientesService.post('guardarTramitePendiente', this.objTramite)

        this.dialogRef.close({ success: true });
        if (this._snackBar.valError(result)) return;
        this._snackBar.open('Trámite guardado correctamente', 's')


    }

    async guardarCambiosTramites() {

        this.objTramite = {
            id: this.data.id_tramite_pendiente,
            codigo_medicamento: this.data.codigo_medicamento,
            formula_id: this.data.formula_id,
            empresa_id_traslado: this.ingresarTraslado.getEmpresaTraslado(),
            prefijo_traslado: this.ingresarTraslado.getPrefijoTraslado(),
            numero_traslado: this.ingresarTraslado.getNumeroTraslado(),
            pedido_duana: this.pedidoBodega.getPedidoDuana(),
            pedido_farmacia: this.pedidoBodega.getPedidoFarmacia(),
            orden_compra: this.compras.getOrdenCompra(),
            en_farmacia: this.enFarmacia.getObservacion()
        }

        let result = await this.TrazabilidadPendientesService.put('actualizarTramitePendiente', this.objTramite, this.data.id_tramite_pendiente)

        this.dialogRef.close({ success: true });
        if (this._snackBar.valError(result)) return;
        this._snackBar.open('Trámite actualizado correctamente', 's')

    }

}
