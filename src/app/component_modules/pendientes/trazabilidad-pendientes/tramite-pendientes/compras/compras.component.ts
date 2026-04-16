import { Component, OnInit, Input  } from '@angular/core';
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
//import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { TrazabilidadPendientesService } from '../../../../../services/trazabilidadPendientes/trazabilidadPendientes.service';

@Component({
  selector: 'app-compras',
  templateUrl: './compras.component.html',
})
export class Compras implements OnInit {
    @Input() data: any;
    //--------------------------Variables y Constructor--------------------------//
    ordenCompraSeleccionado: string = "";
    listaOrdenesCompra: Array<any> = [];


    constructor(
        private TrazabilidadPendientesService: TrazabilidadPendientesService,
        private _snackBar: SnackBarService,
    ) { }


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        this.ordenCompraSeleccionado = this.data.orden_compra
        // orde_compra y orden_id
        var ordenes = await this.TrazabilidadPendientesService.get('listarOrdenes', null)

        this.listaOrdenesCompra = [{ orden_id: null }, ...ordenes.payload]

        this.ordenCompraSeleccionado = this.ordenCompraSeleccionado
        ? this.listaOrdenesCompra.find(pedido => pedido.orden_id === this.ordenCompraSeleccionado)?.orden_id || null
        : null;
    }

    getOrdenCompra() {
        return this.ordenCompraSeleccionado
    }

    //-----------------------------------Tabla-----------------------------------//


    //---------------------------------Servicios---------------------------------//
}
