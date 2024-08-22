import { Component, OnInit, Inject, Output, EventEmitter } from '@angular/core';
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../../../services/comunicaciones.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TrazabilidadPendientesService } from 'src/app/services/trazabilidadPendientes/trazabilidadPendientes.service';

@Component({
    selector: 'app-ingresar-traslado',
    templateUrl: './ingresar-traslado.component.html',
})
export class IngresarTraslado implements OnInit {
    @Output('dataTraslado') dataTraslado = new EventEmitter<any>()
    //--------------------------Variables y Constructor--------------------------//

    trasladoSeleccionado: string = "";
    listaTraslados: Array<any> = [];

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private TrazabilidadPendientesService: TrazabilidadPendientesService,
        private comunicacionesService: ComunicacionesService,
        private _snackBar: SnackBarService
    ) { }

    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {

        var traslados = await this.TrazabilidadPendientesService.get('listarTrasladosId', null)

        this.listaTraslados = traslados.payload

    }

    enviarDataTramite() {
        const datosTraslado = this.trasladoSeleccionado;
        this.dataTraslado.emit(datosTraslado);
    }


    //---------------------------------Servicios---------------------------------//
}
