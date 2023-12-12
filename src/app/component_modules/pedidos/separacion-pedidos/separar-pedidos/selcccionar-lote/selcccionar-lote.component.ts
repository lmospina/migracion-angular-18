import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import { SeparacionProductosService } from '../../../../../services/pedidos/separacion-productos/separacion-productos.service';
import Tabla from '../../../../../helpers_g/tabla';
import  { NgDialogAnimationService }  from '../../../../../services/dialog.service';
import { DialogConfirmarComponent } from '../../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
// import { ColumnMode } from '../../../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';

@Component({
  selector: 'app-selcccionar-lote',
  templateUrl: './selcccionar-lote.component.html',
  styleUrls: ['./selcccionar-lote.component.scss']
})
export class SelcccionarLoteComponent implements OnInit {

    columnas:any = {...this.tabla.columnas};
    // administrarColumnas = { width_tabla: "100%", display_menu: "none" };
    // scrollH: boolean = false;
    // ColumnMode = ColumnMode;
    constructor(
        public dialogRef: MatDialogRef<SelcccionarLoteComponent>,
            @Inject(MAT_DIALOG_DATA) public pedido: any,
        private service: SeparacionProductosService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public dialog: NgDialogAnimationService,
    ) {
        console.log('data :::::::::::::::::::::::::::::', pedido.producto);
        console.log('data :::::::::::::::::::::::::::::', pedido.disponibilidad);
        this.inicializarTabla();
    }


    ngOnInit(): void {

    }


    inicializarTabla() {
        let width = 90;
        let columnas:any = [
            {name: ' ', width: 100},
            {name: 'Lote', prop: 'lote', width: 100},
            {name: 'F. Vencimiento', prop: 'fecha_vencimiento', width: 200},
            {name: 'Existencia', prop: 'existencia_actual', width: 200},
            {name: 'Disponible', prop: 'disponible', width: 200},
            {name: 'Cantidad', width: 200},
            {name: 'Opciones', prop: '', width: 150},
        ];
        this.columnas.cols = columnas;
    }

    duplicarLote(idx, row){
        let lote = {...row};
        lote.separado = false;
        lote.cajas = 0;
        let _lotes = [...this.pedido.disponibilidad.existenciasProductos];
        _lotes.splice(idx + 1, 0, lote);
        this.pedido.disponibilidad.existenciasProductos = _lotes;
    }

    async confirmAnularSeparacion(row){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: 'Desea eliminar el producto?', mensaje: 'Esta seguro que desea eliminar el producto?'},
        });

        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                this.anularSeparacion(row);
            }
        })

    }

    anularSeparacion(row){

    }



}
