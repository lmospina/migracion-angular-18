import { Component, OnInit, Inject, Input, Output, EventEmitter } from '@angular/core';
import  { NgDialogAnimationService }  from '../../../../../../services/dialog.service';
import { I002Service } from '../../../../../../services/bodegas/I002/i002.service'
import { Router } from "@angular/router";
import Texto from '../../../../../../helpers_g/texto';
import Tabla from '../../../../../../helpers_g/tabla';
import { SnackBarService } from '../../../../../../services/snackBar/snack-bar.service';
import { listaBuscarProductos } from '../lista-buscar-productos/lista-buscar-productos.component'
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import  ComunicacionesService  from 'src/app/services/comunicaciones.service';

@Component({
    selector: 'app-productos-x-autorizar',
    templateUrl: '../lista-productos-x-autorizar/lista-productos-x-autorizar.component.html',
    styleUrls: ['../lista-productos-x-autorizar/lista-productos-x-autorizar.component.scss']
})

export class listaProductosXAutorizar implements OnInit {

    @Input() data: any;
    @Output() ejecutarEnPadre = new EventEmitter<void>();
    tablaProductos: any = {cols: [], allColumns: [] }
    listaProductosXAutorizar: any
    loading: boolean = false;
    lengthProductos:any 

    constructor(
        private service: I002Service,
        private router: Router,
        public dialog: NgDialogAnimationService,
        private texto: Texto,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
        private ComunicacionesService: ComunicacionesService,
    ) {}

    // -------------------------- Funcionalidades -------------------------- \\

    async ngOnInit(): Promise<void>  {
        if (this.data.valueOrdenesCompra) {
            this.listarProductosPorAutorizar()
        }
        this.inicializarTabla()
        this.tabla.resizeTable(50);
    }

    buscarProductos(){
        const dialogRef = this.dialog.open(listaBuscarProductos, {
            data: this.data,
            maxWidth: '97vw',
            maxHeight: '95vh',
            height: '100%',
            width: '100%',
            animation: { to: 'left' }
            // disableClose: false,
        });
          dialogRef.afterClosed().subscribe(async result => {
            this.listarProductosPorAutorizar()
        })
    }
    
    disableButton(){
        if (this.data.valueListaProveedores == undefined || this.data.valueListaProveedores == '') {
            return true
        }else if(this.data.valueOrdenesCompra == undefined || this.data.valueOrdenesCompra == ''){
            return true
        }else if(this.data.observacion == undefined || this.data.observacion == ''){
            return true
        }else{
            return false
        }
    }

    enviarDatos(obj) {        
        this.ComunicacionesService.sendData(obj);
    }

    async limpiarDatos(){
        this.data.valueListaProveedores = undefined
        this.data.valueOrdenesCompra = undefined
        this.data.valueTipoIngreso = 1
        this.data.observacion = undefined
        this.listaProductosXAutorizar = undefined
        await this.listarProductosPorAutorizar()
    }
    
    ngOnDestroy() {}

    // -------------------------- Tabla -------------------------- \\

    inicializarTabla() {
        let columns:any = [
            {name: 'Codigo Producto', prop: 'codigo_producto', width: 40},
            {name: 'Descripcion', prop: 'descripcion', width: 300},
            {name: 'Lote', prop: 'lote', width: 40},
            {name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 50},
            {name: 'Cantidad', prop: 'cantidad', width: 40},
            {name: 'IVA %', prop: 'iva', width: 40},
            {name: '% Gravament', prop: 'porcentaje_gravamen', width: 40},
            {name: 'Valor Total', prop: 'total_costo', width: 40},
            {name: 'Opcion', width: 40}
        ];
        this.tablaProductos.cols = columns;
        this.tablaProductos.allColumns = columns;
    }


    // -------------------------- Servicios -------------------------- \\

    async listarProductosPorAutorizar(){

        if (this.data.valueOrdenesCompra != undefined) {
            this.loading = true;
    
            let obj = {
                ordenPedidoId: this.data.valueOrdenesCompra.descripcion,
            }
            const response = await this.service.get('listarProductosPorAutorizar', obj);
            if(this._snackBar.valError(response)) return [];
            this.listaProductosXAutorizar = response.payload
            await this.enviarDatos(this.listaProductosXAutorizar)
            this.ejecutarEnPadre.emit()
            this.lengthProductos = this.listaProductosXAutorizar.length
            this.loading = false;
            this.disableButton()
            this.inicializarTabla()
            this.tabla.resizeTable(200);
        }

    }

    async deleteItemProductoFOC(value){

        let obj = {
            codProducto: value.codigo_producto,
            itemId: value.item_id,
            tipoDelete: 1
        }

        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: 'Desea eliminar el siguiente producto?', mensaje: value.descripcion},
        });

        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                const response = await this.service.post('deleteItemProductoFOC', obj);
                if(this._snackBar.valError(response)) return [];
                if (!response.error) {
                    this._snackBar.open('Se elimino producto correctamente', 's')
                    this.listarProductosPorAutorizar()
                }
            }
        })

    }
}