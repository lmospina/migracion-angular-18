import { Component, OnInit, Input } from '@angular/core';
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../../../services/comunicaciones.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
//import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { TrazabilidadPendientesService } from '../../../../../services/trazabilidadPendientes/trazabilidadPendientes.service';

@Component({
    selector: 'app-pedido-bodega',
    templateUrl: './pedido-bodega.component.html',
})
export class PedidoBodega implements OnInit {
    @Input() data: any;

    pedidoDuanaSeleccionado: string = "";
    pedidoFarmaciaSeleccionado: string = "";
    listaPedidosDuana: Array<any> = [];
    listaPedidosFarmacia: Array<any> = [];

    //--------------------------Variables y Constructor--------------------------//


    constructor(
        private TrazabilidadPendientesService: TrazabilidadPendientesService,
        private _snackBar: SnackBarService,
    ) { }


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {

        this.pedidoDuanaSeleccionado = this.data.pedido_duana
        this.pedidoFarmaciaSeleccionado = this.data.pedido_farmacia

        var pedidosDuana = await this.TrazabilidadPendientesService.get('listarPedidosDuana', null)
        var pedidosFarmacia = await this.TrazabilidadPendientesService.get('listarPedidosFarmacia', null)

        this.listaPedidosDuana = [{ pedido_id_duana: null }, ...pedidosDuana.payload];
        this.listaPedidosFarmacia = [{ pedido_id_farmacia: null }, ...pedidosFarmacia.payload];

        this.pedidoDuanaSeleccionado = this.pedidoDuanaSeleccionado
            ? this.listaPedidosDuana.find(pedido => pedido.pedido_id_duana === this.pedidoDuanaSeleccionado)?.pedido_id_duana || null
            : null;

        this.pedidoFarmaciaSeleccionado = this.pedidoFarmaciaSeleccionado
            ? this.listaPedidosFarmacia.find(pedido => pedido.pedido_id_farmacia === this.pedidoFarmaciaSeleccionado)?.pedido_id_farmacia || null
            : null;

    }

    getPedidoDuana() {
        return this.pedidoDuanaSeleccionado
    }

    getPedidoFarmacia() {
        return this.pedidoFarmaciaSeleccionado
    }

    //-----------------------------------Tabla-----------------------------------//


    //---------------------------------Servicios---------------------------------//
}
