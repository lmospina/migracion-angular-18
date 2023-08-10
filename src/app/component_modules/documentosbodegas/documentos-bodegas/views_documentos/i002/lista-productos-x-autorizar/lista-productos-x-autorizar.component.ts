import { Component, OnInit, Inject, Input } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { I002Service } from '../../../../../../services/bodegas/I002/i002.service'
import { Router } from "@angular/router";
import Texto from '../../../../../../helpers_g/texto';
import Tabla from '../../../../../../helpers_g/tabla';
import { SnackBarService } from '../../../../../../services/snackBar/snack-bar.service';
import { listaBuscarProductos } from '../lista-buscar-productos/lista-buscar-productos.component'

@Component({
    selector: 'app-productos-x-autorizar',
    templateUrl: '../lista-productos-x-autorizar/lista-productos-x-autorizar.component.html',
    styleUrls: ['../lista-productos-x-autorizar/lista-productos-x-autorizar.component.scss']
})

export class listaProductosXAutorizar implements OnInit {

    @Input() data: any;
    tablaProductos: any = {cols: [], allColumns: [] }

    constructor(
        private service: I002Service,
        private router: Router,
        public dialog: MatDialog,
        private texto: Texto,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
    ) { 
        // this.data = this.router.getCurrentNavigation()//.extras.state; 
    }

    async ngOnInit(): Promise<void>  {
        console.log("listaProductosXAutorizar ----------------------- ", this.data);
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'Codigo Producto', prop: 'codigo_producto', width: 60},
            {name: 'Descripcion', prop: 'lote', width: 200},
            {name: 'Lote', prop: 'nombre', width: 80},
            {name: 'Fecha Vencimiento', prop: 'fecha_registro', width: 100},
            {name: 'Cantidad', prop: 'accion_id', width: 80},
            {name: 'IVA %', prop: 'cantidad_antes', width: 80},
            {name: '% Gravament', prop: 'actual', width: 80},
            {name: 'Valor Total', prop: 'fecha_vencimiento', width: 80},
            {name: 'Opcion', prop: 'fecha_vencimiento', width: 80}
        ];
        this.tablaProductos.cols = columns;
        this.tablaProductos.allColumns = columns;
    }

    buscarProductos(){
        const dialogRef = this.dialog.open(listaBuscarProductos, {
            maxWidth: 'none !important',
            width: '90%',
            disableClose: false,
            data: this.data,
        });
          dialogRef.afterClosed().subscribe(async result => {
      
            // if (result != null && result != undefined) {
            //   this.doc_tmp_id = "";
            //   this.doc_tmp_id = result;
            // }
            // console.log("cuando cerramos este es el result >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ", this.doc_tmp_id);
            // this.buscarlistProductoSeleccionados();
      
        })
    }

    ngOnDestroy() {}

    disableButton(){
        if (this.data.valueListaProveedores == undefined || this.data.valueListaProveedores == '') {
            return true
        }else if(this.data.valueOrdenesCompra == undefined || this.data.valueOrdenesCompra == ''){
            return true
        }else if(this.data.valueTipoIngreso == undefined || this.data.valueTipoIngreso == ''){
            return true
        }else if(this.data.observacion == undefined || this.data.observacion == ''){
            return true
        }else{
            return false
        }
    }

}