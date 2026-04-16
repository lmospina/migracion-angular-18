import { Component, OnInit, Input } from '@angular/core';
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../../../services/comunicaciones.service';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
//import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { TrazabilidadPendientesService } from '../../../../../services/trazabilidadPendientes/trazabilidadPendientes.service';

@Component({
    selector: 'app-ingresar-traslado',
    templateUrl: './ingresar-traslado.component.html',
})
export class IngresarTraslado implements OnInit {
    @Input() data: any;
    //--------------------------Variables y Constructor--------------------------//

    trasladoSeleccionado: any = {};
    listaTraslados: Array<any> = [];
    constructor(
        private TrazabilidadPendientesService: TrazabilidadPendientesService,
        private _snackBar: SnackBarService,
    ) { }


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        this.trasladoSeleccionado = {
            empresa_id: this.data.empresa_id_traslado,
            prefijo: this.data.prefijo_traslado,
            numero: this.data.numero_traslado,
            traslado_id: this.data.traslado_id
        };

        const traslados = await this.TrazabilidadPendientesService.get('listarTrasladosId', null);
        this.listaTraslados = [{ traslado_id: null, empresa_id: null, prefijo: null, numero: null }, ...traslados.payload];

        this.trasladoSeleccionado = this.listaTraslados.find(traslado =>
            traslado.empresa_id === this.trasladoSeleccionado.empresa_id &&
            traslado.prefijo === this.trasladoSeleccionado.prefijo &&
            traslado.numero === this.trasladoSeleccionado.numero &&
            traslado.traslado_id === this.trasladoSeleccionado.traslado_id
        );
    }

    getEmpresaTraslado(): string {
        return this.trasladoSeleccionado?.empresa_id || '';
    }

    getPrefijoTraslado(): string {
        return this.trasladoSeleccionado?.prefijo || '';
    }

    getNumeroTraslado(): string {
        return this.trasladoSeleccionado?.numero || '';
    }


    //---------------------------------Servicios---------------------------------//
}
