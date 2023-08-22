import { Component, OnInit, Inject, Input } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { I002Service } from '../../../../../../services/bodegas/I002/i002.service'
import { Router } from "@angular/router";
import Texto from '../../../../../../helpers_g/texto';
import Tabla from '../../../../../../helpers_g/tabla';
import { SnackBarService } from '../../../../../../services/snackBar/snack-bar.service';

@Component({
    selector: 'app-lista-buscar-productos',
    templateUrl: './lista-buscar-productos.component.html',
    styleUrls: ['./lista-buscar-productos.component.scss']
})


export class listaBuscarProductos implements OnInit {

    tablaProductos: any = { cols: [], allColumns: [] }
    convenciones: any = [
        {name: 'Regulado',class: '_bg_primary', id: '0'},
        {name: 'Sin contrato',class: '_bg_success', id: '1', cod: 'N'},
        {name: 'Con contrato',class: '_bg_danger', id: '2', cod: 'A'},
    ];
    filtroBusqueda: any = null
    listaLaboratorios: any
    laboratorio: any = null
    listaProductos: any
    valueProductos: any
    tiposBusqueda = [{ viewValue: 'Descripcion', value: '1'},{ viewValue: 'Codigo', value: '2'}]
    valueTipoBusqueda: any = '1'
    validaProductoUpdate: any = "";
    editing: any = {};
    loading: boolean = false;
    fechaVencimiento: any

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private service: I002Service,
        public dialog: MatDialog,
        private texto: Texto,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
    ) {}

    // -------------------------- Funcionalidades -------------------------- \\
    
    async ngOnInit(): Promise<void>  {
        this.listarLaboratorios()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    async asignar(campo:string, $event){
        this[campo] = $event;
    }

    async asignarFecha(rowIndex){
        Object.assign(this.listaProductos[rowIndex], { fechaVencimiento: this.fechaVencimiento });
    }


    async listarLaboratorios(){
        const response = await this.service.listarLaboratorios({obj: ''});
        if(this._snackBar.valError(response)) return [];
        response.payload.unshift({descripcion: 'Todos', laboratorio_id: null});
        this.listaLaboratorios = response.payload
    }

    updateValueProductos(event, cell, rowIndex, value){
        this.validaProductoUpdate = value;
        this.editing[rowIndex + '-' + cell] = false;
        this.listaProductos[rowIndex][cell] = event;
        this.listaProductos = [...this.listaProductos];
        // console.log('UPDATED! ---------------- ', this.listaProductos[rowIndex]);
    }

    onKeyPressAll(event: KeyboardEvent) {
        const inputChar = String.fromCharCode(event.keyCode);
        const pattern = /^[0-9]*$/;
        if (!pattern.test(inputChar)) {
          event.preventDefault();
        }
    }

    // -------------------------- Tabla -------------------------- \\

    inicializarTabla() {
        let columns:any = [
            {name: 'Codigo Producto', prop: 'codigo_producto', width: 20},
            {name: 'Descripcion', prop: 'descripcion', width: 300},
            {name: 'Cantidad', width: 40},
            {name: 'Valor Unitario', width: 50},
            {name: 'IVA', prop: 'porc_iva', width: 30},
            {name: 'Lote', width: 20},
            {name: 'Fecha Vencimiento', width: 50},
            {name: 'Justificacion', width: 50},
            {name: 'Opcion', width: 10},
        ];
        this.tablaProductos.cols = columns;
        this.tablaProductos.allColumns = columns;
    }

    // -------------------------- Servicios -------------------------- \\
    
    async buscarProductos(){
        this.loading = true;

        let obj = {
            terminoBusqueda: this.filtroBusqueda,
            ordenPedidoId: this.data.valueOrdenesCompra.descripcion,
            // ordenPedidoId: 234165,// baxter
            // ordenPedidoId: 234266, // Duana
            docTmpId: 0,
            laboratorio: this.laboratorio && this.laboratorio.laboratorio_id ? this.laboratorio.laboratorio_id : undefined,
            tipoBusqueda: this.valueTipoBusqueda
        }

        const response = await this.service.get('listarProductosParaAsignar', obj);
        if(this._snackBar.valError(response)) return [];
        this.listaProductos = response.payload
        this.loading = false;
        console.log("listarProductosParaAsignar ---------------------- ", this.listaProductos);        
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    async insertItemFOC(){
        let obj = {

        }

        const response = await this.service.post('insertItemFOC', obj);
        if(this._snackBar.valError(response)) return [];
        if (!response.error) {
            this._snackBar.open('Temporal FOC guardado correctamente', 's')
        }
    }
}

