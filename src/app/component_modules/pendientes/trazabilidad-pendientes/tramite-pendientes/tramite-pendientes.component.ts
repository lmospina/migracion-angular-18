import { Component, OnInit, Inject, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
import { MatTabGroup } from '@angular/material/tabs'; //Angular 15
//import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialogRef as MatDialogRef } from '@angular/material/legacy-dialog';
//import { MatLegacyTabGroup as MatTabGroup } from '@angular/material/legacy-tabs';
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
    items: any[] = [];
    editable: boolean = false;
    dataInicial: {} = {}

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private TrazabilidadPendientesService: TrazabilidadPendientesService,
        private _snackBar: SnackBarService,
        private dialogRef: MatDialogRef<TramitePendientesComponent>
    ) { }

    ngOnInit(): void {
        this.editable = this.data.editable;
        this.dataInicial = this.editable? this.data.items[0] : {};
        this.items = Array.isArray(this.data.items) ? this.data.items : (this.data.items?.items ?? [this.data.items]).filter(Boolean);
        console.log('PENDIENTES QUE LLEGAN A LA MODAL: ', this.items)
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
        if (this.isSaving) return;
        this.isSaving = true;

        try {
            await this.guardarTramitesMulti();
        } finally {
            this.isSaving = false;
        }
    }

    private buildBaseTramite() {
        return {
            empresa_id_traslado: this.ingresarTraslado.getEmpresaTraslado(),
            prefijo_traslado: this.ingresarTraslado.getPrefijoTraslado(),
            numero_traslado: this.ingresarTraslado.getNumeroTraslado(),
            pedido_duana: this.pedidoBodega.getPedidoDuana(),
            pedido_farmacia: this.pedidoBodega.getPedidoFarmacia(),
            orden_compra: this.compras.getOrdenCompra(),
            en_farmacia: this.enFarmacia.getObservacion(),
        };
    }

    async guardarTramitesMulti() {
        const base = this.buildBaseTramite();
        console.log(base)
        console.log(this.items)

        const ops = this.items.map(item => {
            console.log(item.id_tramite_pendiente)

            const body: any = {
                ...base,
                codigo_medicamento: item.codigo_medicamento,
                formula_id: item.formula_id,
                editable: this.editable
            };

            if (item.id_tramite_pendiente) {
                body.id = item.id_tramite_pendiente;
                return this.TrazabilidadPendientesService
                    .put('actualizarTramitePendiente', body, item.id_tramite_pendiente);
            } else {
                return this.TrazabilidadPendientesService
                    .post('guardarTramitePendiente', body);
            }
        });

        // Maneja parciales correctamente
        const results = await Promise.allSettled(ops);

        const ok = results.filter(r =>
            r.status === 'fulfilled' && !this._snackBar.valError((r as any).value)
        ).length;

        const total = results.length;
        const fail = total - ok;

        // Cierra y notifica
        this.dialogRef.close({ success: ok > 0, ok, fail, total });

        if (ok > 0) {
            this._snackBar.open(
                `Trámite${ok > 1 ? 's' : ''} ${fail ? 'parcialmente ' : ''}guardado${ok > 1 ? 's' : ''} (${ok}/${total})`,
                's'
            );
        }
        if (fail > 0) {
            this._snackBar.open(`No se pudieron procesar ${fail} de ${total}`, 'w');
        }
    }

    // async guardarTramites() {

    //     this.objTramite = {
    //         codigo_medicamento: this.data.codigo_medicamento,
    //         formula_id: this.data.formula_id,
    //         empresa_id_traslado: this.ingresarTraslado.getEmpresaTraslado(),
    //         prefijo_traslado: this.ingresarTraslado.getPrefijoTraslado(),
    //         numero_traslado: this.ingresarTraslado.getNumeroTraslado(),
    //         pedido_duana: this.pedidoBodega.getPedidoDuana(),
    //         pedido_farmacia: this.pedidoBodega.getPedidoFarmacia(),
    //         orden_compra: this.compras.getOrdenCompra(),
    //         en_farmacia: this.enFarmacia.getObservacion()
    //     }

    //     let result = await this.TrazabilidadPendientesService.post('guardarTramitePendiente', this.objTramite)

    //     this.dialogRef.close({ success: true });
    //     if (this._snackBar.valError(result)) return;
    //     this._snackBar.open('Trámite guardado correctamente', 's')


    // }

    // async guardarCambiosTramites() {

    //     this.objTramite = {
    //         id: this.data.id_tramite_pendiente,
    //         codigo_medicamento: this.data.codigo_medicamento,
    //         formula_id: this.data.formula_id,
    //         empresa_id_traslado: this.ingresarTraslado.getEmpresaTraslado(),
    //         prefijo_traslado: this.ingresarTraslado.getPrefijoTraslado(),
    //         numero_traslado: this.ingresarTraslado.getNumeroTraslado(),
    //         pedido_duana: this.pedidoBodega.getPedidoDuana(),
    //         pedido_farmacia: this.pedidoBodega.getPedidoFarmacia(),
    //         orden_compra: this.compras.getOrdenCompra(),
    //         en_farmacia: this.enFarmacia.getObservacion()
    //     }

    //     let result = await this.TrazabilidadPendientesService.put('actualizarTramitePendiente', this.objTramite, this.data.items.id_tramite_pendiente)

    //     this.dialogRef.close({ success: true });
    //     if (this._snackBar.valError(result)) return;
    //     this._snackBar.open('Trámite actualizado correctamente', 's')

    // }

}
