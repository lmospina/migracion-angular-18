import { Component, OnInit, Inject, ViewChild, ElementRef } from '@angular/core';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../../services/comunicaciones.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef } from '@angular/material/legacy-dialog';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';
import Fecha from '../../../../helpers_g/fecha';
import { TrazabilidadPendientesService } from '../../../../services/trazabilidadPendientes/trazabilidadPendientes.service';

@Component({
    selector: 'app-novedades-entrega',
    templateUrl: './novedades-entrega.component.html',
    styleUrls: ['./novedades-entrega.component.scss']
})
export class NovedadesEntrega implements OnInit {
    @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_1: ElementRef;
    //--------------------------Variables y Constructor--------------------------//

    public files: any[] = [];
    listadoNovedades: any[] = [];
    columnas: any = { cols: [], allColumns: [] };


    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialog: MatDialog,
        public tabla: Tabla,
        public texto: Texto,
        public fecha: Fecha,
        private TrazabilidadPendientesService: TrazabilidadPendientesService,
    ) { }


    //---------------------------------Funciones---------------------------------//

    abrirImagen(imagenBase64){

        if (imagenBase64) {
            var ventana = window.open('', '_blank');

            ventana.document.write('<html><head><title>Imagen evidencia</title></head><body>');
            ventana.document.write('<img src="' + imagenBase64 + '" style="max-width: 100%; max-height: 100%;"/>');
            ventana.document.write('</body></html>');

            ventana.document.close();
        } else {
            console.error("No hay imagen para mostrar.");
        }
    }

    async ngOnInit(): Promise<void> {
        console.log(this.data)
        var obj = {
            codigo_medicamento: this.data.codigo_medicamento,
            formula_id: this.data.from_hc_pendiente? this.data.formula_papel : this.data.formula_id
        }
        console.log(obj)
        var novedadesEntrega = await this.TrazabilidadPendientesService.get('obtenerNovedadesEntrega', obj)
        this.listadoNovedades = novedadesEntrega.payload
        this.inicializarTabla()
        this.tabla.resizeTable(600);
    }

    inicializarTabla() {
        let columns: any = [
            { name: 'NOVEDAD', prop: 'novedad_entrega', porcent: 42, index: 0 },
            { name: 'FECHA REGISTRO', prop: 'fecha_registro', porcent:28, index: 1 },
            { name: 'IMG', prop: 'evidencia', porcent: 0.5, index: 2 }
        ];

        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }

    formatearFecha(fecha) {

        return this.fecha.frmt2(fecha)

    }

    ngAfterViewInit(): void {
        const item = this.my_table_1.nativeElement;
        new ResizeObserver((entries) => {
            this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
        }).observe(item);
    }

    //-----------------------------------Tabla-----------------------------------//

}
