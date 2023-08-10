import { Component, OnInit, Inject, Input } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { I002Service } from '../../../../../../services/bodegas/I002/i002.service'
import { Router } from "@angular/router";
import Texto from '../../../../../../helpers_g/texto';
import Tabla from '../../../../../../helpers_g/tabla';
import { SnackBarService } from '../../../../../../services/snackBar/snack-bar.service';
import { TabChangeService } from 'src/app/helpers_g/tabsChange';

@Component({
    selector: 'app-productos-ingresados',
    templateUrl: './lista-productos-ingresados.component.html',
    styleUrls: ['./lista-productos-ingresados.component.scss']
})

export class listaProductosIngresados implements OnInit {

    @Input() data: any;
    tablaProductos: any = {cols: [], allColumns: [] }
    listaDetalleOrdenCompra: any

    constructor(
        private service: I002Service,
        private router: Router,
        public dialog: MatDialog,
        private texto: Texto,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
        private tabChangeService: TabChangeService,
    ) { 
        // this.data = this.router.getCurrentNavigation().extras.state; 
    }

    async ngOnInit(): Promise<void>  {
        console.log("listaProductosIngresados ----------------------- ", this.data);

        this.tabChangeService.tabChanged$.subscribe(tabIndex => {
            console.log("listaProductosIngresados --------------- ", tabIndex);
            
            if (tabIndex === 0) {
                if (this.data.valueOrdenesCompra !== undefined) {
                    this.listarDetalleOrdenCompra()
                }
            }
        });
        
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    async listarDetalleOrdenCompra(){
        const response = await this.service.listarDetalleOrdenCompra({ordenCompra: this.data.valueOrdenesCompra.numero_orden});
        if(this._snackBar.valError(response)) return [];
        this.listaDetalleOrdenCompra = response.payload
        this.inicializarTabla()
        this.tabla.resizeTable(200);
        console.log("listarDetalleOrdenCompra ------------- ", this.listaDetalleOrdenCompra);
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'Codigo', prop: 'codigo_producto', width: 60},
            {name: 'Descripcion', prop: 'descripcion_producto', width: 200},
            {name: 'Cantidad', prop: 'cantidad_solicitada', width: 40},
            {name: 'Cant. Recibida', prop: 'cantidad_recibida', width: 80},
            {name: 'Lote', prop: 'lote_temp', width: 80},
            {name: 'Localizacion', prop: 'cantidad_antes', width: 80},
            {name: 'Fecha Vencimiento', prop: 'fecha_vencimiento_temp', width: 80},
            {name: 'Valor Unitario', prop: 'valor', width: 80},
            {name: 'Opcion', prop: 'fecha_vencimiento', width: 80}
        ];
        this.tablaProductos.cols = columns;
        this.tablaProductos.allColumns = columns;
    }


    ngOnDestroy() {}

}