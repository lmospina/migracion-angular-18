import { Component, OnInit, Inject } from '@angular/core';
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../../../services/comunicaciones.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TrazabilidadPendientesService } from 'src/app/services/trazabilidadPendientes/trazabilidadPendientes.service';

@Component({
  selector: 'app-compras',
  templateUrl: './compras.component.html',
})
export class Compras implements OnInit {

    //--------------------------Variables y Constructor--------------------------//
    ordenCompraSeleccionado: string = "";
    listaOrdenesCompra: Array<any> = [];


    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private comunicacionesService:ComunicacionesService,
        private TrazabilidadPendientesService: TrazabilidadPendientesService,
        private _snackBar: SnackBarService,
    ) { }


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        var ordenes = await this.TrazabilidadPendientesService.get('listarPedidosDuana', null)

        this.listaOrdenesCompra = ordenes.payload

        console.log(this.listaOrdenesCompra)
    }

    //-----------------------------------Tabla-----------------------------------//


    //---------------------------------Servicios---------------------------------//
}
