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

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
    ) { }

    ngOnInit(): void {
    }

    getDataTramite(data: any) {
        console.log('Datos recibidos:', data);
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
