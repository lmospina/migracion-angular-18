import { Component, OnInit, Inject, Input } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { I002Service } from '../../../../../../services/bodegas/I002/i002.service'
import { Router } from "@angular/router";
import Texto from '../../../../../../helpers_g/texto';
import Tabla from '../../../../../../helpers_g/tabla';
import { SnackBarService } from '../../../../../../services/snackBar/snack-bar.service';
import { format } from 'date-fns';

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
    tipoJustificacion: any
    valueJustificacion: any
    fechaActual: Date = new Date();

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
        console.log("this.data ----------------------------- ", this.data);
        this.listarLaboratorios()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    async asignar(campo:string, $event){
        this[campo] = $event;
    }

    async asignarFecha(rowIndex){
        const fecha = new Date(this.fechaVencimiento)
        Object.assign(this.listaProductos[rowIndex], { fechaVencimiento: fecha });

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

    restaFechas(fecha1: Date, fecha2: Date): number {
        const unDia = 24 * 60 * 60 * 1000; // Número de milisegundos en un día
        const diferenciaMilisegundos = fecha2.getTime() - fecha1.getTime();
        return Math.round(diferenciaMilisegundos / unDia);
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

    async insertItemFOC(rowIndex){

        if (this.data.listaGetDocTempotal) {

            const diferencia: number = this.restaFechas(this.fechaActual, this.listaProductos[rowIndex].fechaVencimiento);

            if (diferencia >= 0 && diferencia <= 45) {
                // console.log("Producto próximo a vencer");
                this._snackBar.open('Producto próximo a vencer', 'e')
                // Aquí podrías usar un servicio para mostrar una alerta en lugar de imprimir en la consola
            }else{

                let valor = parseFloat(this.listaProductos[rowIndex].valorUniUpdate)
                const porc_iva = this.listaProductos[rowIndex].porc_iva;
                const porc_iva_float = parseFloat(porc_iva.replace(",", "."));
                let porcentaje = ((valor + porc_iva_float) / 100)
                let valorMasPorcentaje = valor + porcentaje
                let totalCosto = valorMasPorcentaje * this.listaProductos[rowIndex].cantidadUpdate

                let obj = {
                    codProducto: this.listaProductos[rowIndex].codigo_producto,
                    cantidad: this.listaProductos[rowIndex].cantidadUpdate,
                    lote: this.listaProductos[rowIndex].loteUpdate,
                    fechaVencimiento: format(this.listaProductos[rowIndex].fechaVencimiento, 'yyyy-MM-dd'),
                    justificacionIngreso: this.valueJustificacion,
                    ordenPedidoId: this.data.valueOrdenesCompra.descripcion,
                    totalCosto: totalCosto,
                    itemId: '-1',
                    valorUnitarioCompra: this.listaProductos[rowIndex].valorUniUpdate,
                    valorUnitarioFactura: this.listaProductos[rowIndex].valorUniUpdate,
                    fechaIngreso: format(this.fechaActual, 'yyyy-MM-dd'),
                    porcentajeGravamen: porc_iva_float,
                    docTmpId: this.data.listaGetDocTempotal.doc_tmp_id,
                }

                const response = await this.service.post('insertItemFOC', obj);
                if(this._snackBar.valError(response)) return [];
                if (!response.error) {
                    if (response.payload === '1') {
                        this._snackBar.open('Temporal FOC guardado correctamente', 's')
                    }else if (response.payload === '2') {
                        this._snackBar.open('El producto '+obj.codProducto+' no se encuentra en bodegas_existencias', 'e')
                    }
                }
            }
        }else{
            this._snackBar.open('Debe crear primero el temporal', 'e')
        }
    }
}

