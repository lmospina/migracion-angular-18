import { Component, OnInit, Inject } from '@angular/core';
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../../../services/comunicaciones.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TrazabilidadPendientesService } from 'src/app/services/trazabilidadPendientes/trazabilidadPendientes.service';

@Component({
  selector: 'app-pedido-bodega',
  templateUrl: './pedido-bodega.component.html',
})
export class PedidoBodega implements OnInit {

    pedidoDuanaSeleccionado: string = "";
    pedidoFarmaciaSeleccionado: string = "";
    listaPedidosDuana: Array<any> = [];
    listaPedidosFarmacia: Array<any> = [];

    //--------------------------Variables y Constructor--------------------------//


    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private TrazabilidadPendientesService: TrazabilidadPendientesService,
        private comunicacionesService:ComunicacionesService,
        private _snackBar: SnackBarService,
    ) { }


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {

        var pedidosDuana = await this.TrazabilidadPendientesService.get('listarPedidosDuana', null)
        var pedidosFarmacia = await this.TrazabilidadPendientesService.get('listarPedidosFarmacia', null)

        this.listaPedidosDuana = pedidosDuana.payload
        this.listaPedidosFarmacia = pedidosFarmacia.payload

        console.log(this.listaPedidosDuana)
        console.log(this.listaPedidosFarmacia)
    }

    //-----------------------------------Tabla-----------------------------------//


    //---------------------------------Servicios---------------------------------//
}
