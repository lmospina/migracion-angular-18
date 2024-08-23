import { Component, OnInit, Inject, Output, EventEmitter  } from '@angular/core';
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../../../services/comunicaciones.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TrazabilidadPendientesService } from 'src/app/services/trazabilidadPendientes/trazabilidadPendientes.service';

@Component({
  selector: 'app-pedido-bodega',
  templateUrl: './pedido-bodega.component.html',
})
export class PedidoBodega implements OnInit {
    @Output('dataTraslado') dataTraslado = new EventEmitter<any>()

    pedidoDuanaSeleccionado: string = "";
    pedidoFarmaciaSeleccionado: string = "";
    listaPedidosDuana: Array<any> = [];
    listaPedidosFarmacia: Array<any> = [];
    pedidos = {
        pedidoDuanaSeleccionado: '',
        pedidoFarmaciaSeleccionado: ''
    }

    //--------------------------Variables y Constructor--------------------------//


    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private TrazabilidadPendientesService: TrazabilidadPendientesService,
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

    enviarDataTramite() {
        const datosTraslado = this.pedidos;
        this.dataTraslado.emit(this.pedidos);
    }

    //-----------------------------------Tabla-----------------------------------//


    //---------------------------------Servicios---------------------------------//
}
