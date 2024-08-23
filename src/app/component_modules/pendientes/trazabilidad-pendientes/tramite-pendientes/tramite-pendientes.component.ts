import { Component, OnInit, Inject, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatTabGroup } from '@angular/material/tabs';

@Component({
    selector: 'app-tramite-pendientes',
    templateUrl: './tramite-pendientes.component.html',
})
export class TramitePendientesComponent implements OnInit {
    @ViewChild('tabGroup') public tabGroup: MatTabGroup

    selectedIndex = 0;
    maxIndex = 3;
    obj= {
        empresa_id_traslado: '',
        prefijo_traslado: '',
        numero_traslado: '',
        pedido_duana: '',
        pedido_farmacia: '',
        orden_compra: '',
        en_farmacia: ''
    }

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
    ) { }

    ngOnInit(): void {
    }

    getDataTramite(data: any) {
        console.log('Datos recibidos:', data);

        this.obj = {
            empresa_id_traslado: data.empresa_id || this.obj.empresa_id_traslado,
            prefijo_traslado: data.prefijo || this.obj.prefijo_traslado,
            numero_traslado: data.numero || this.obj.numero_traslado,
            pedido_duana: data.pedidoDuanaSeleccionado || this.obj.pedido_duana,
            pedido_farmacia: data.pedidoFarmaciaSeleccionado || this.obj.pedido_farmacia,
            orden_compra: data.orden_id || this.obj.orden_compra,
            en_farmacia: data.en_farmacia || this.obj.en_farmacia
        };


        console.log(this.obj)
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

    async guardarTramites(){

    }

}
