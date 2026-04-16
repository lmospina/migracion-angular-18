import { Component, Inject, OnInit } from '@angular/core';
import Tabla from '../../../../../helpers_g/tabla';
import Form from '../../../../../helpers_g/form';
import { kardexService } from '../../../../../services/kardex/kardex.service'
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import  ComunicacionesService  from '../../../../../services/comunicaciones.service';
import { movimientos } from '../movimientos.component';
import { formatDate } from '@angular/common';

@Component({
    selector: 'app-modificar-lotes',
    templateUrl: './modificar-lotes.component.html',
    styleUrls: ['./modificar-lotes.component.scss']
})

export class modificarLotes implements OnInit {

    listarlotesProducto: any
    productosML: any = {cols: [], allColumns: [] }
    tituloSpan: String = 'Click para editar'
    cursorInput: String = ''
    cantidadTotal: number = 0
    editing:any = {};
    fechaCrearLote: string = ''
    codigoLote: any = ''
    codigoProducto: any
    empresaId: any
    centroUtilidadId: any
    bodegaId: any

    constructor(private kardexService: kardexService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public form: Form,
        public dialog: MatDialog,
        private comunicacionesService:ComunicacionesService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialogRef: MatDialogRef<movimientos>) { }

    async ngOnInit(): Promise<void> {
        this.codigoProducto = this.data.dataProducto.codigo_producto
        this.empresaId = this.data.dataProducto.empresa_id
        this.centroUtilidadId = this.data.dataProducto.centro_utilidad
        this.bodegaId = this.data.dataProducto.bodega
        await this.consultarExistenciasProducto()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    async actualizarExistenciasProductos(){
        let obj = {
            codigoProducto: this.codigoProducto,
            empresaSeleccionada: this.empresaId,
            centroUtilidadSeleccionado: this.centroUtilidadId,
            bodegaSeleccionada: this.bodegaId,
            existencias: this.listarlotesProducto
        }

        obj.existencias.forEach(element => {
            if (element.cantidad_nueva == 0 && element.cantidad_restar == 0) {
                element.cantidad_nueva = element.existencia_actual
            }
        });

        const result = await this.kardexService.actualizarExistenciasProductos(obj)
        if(this._snackBar.valError(result)) return;

        if(!result.error){
            this._snackBar.open('Se actualizaron las existencias correctamente', 's')
            await this.consultarExistenciasProducto()
            this.inicializarTabla()
            this.tabla.resizeTable(200);
        }
    }

    async consultarExistenciasProducto(){
        this.cantidadTotal = 0

        let obj = {
            empresaSeleccionada: this.data.dataProducto.empresa_id,
            centroUtilidadSeleccionado: this.data.dataProducto.centro_utilidad,
            bodegaSeleccionada: this.data.dataProducto.bodega,
            codigoProducto: this.data.dataProducto.codigo_producto,
            filtro: {filterVencimiento: true}
        }

        const response = await this.kardexService.consultarExistenciasProducto(obj)
        if(this._snackBar.valError(response)) return;
        this.listarlotesProducto = response.payload

        this.listarlotesProducto.forEach(item =>{
            this.cantidadTotal += parseInt(item.existencia_actual)
        })

    }

    inicializarTabla() {
        let columns:any = [
            {name: 'Lote', prop: 'lote', width: 150},
            {name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 150},
            {name: 'Cantidad', prop: 'existencia_actual', width: 150},
            {name: 'Restar Cantidad', prop: 'cantidad_restar', width: 150},
            {name: 'Sumar Cantidad', prop: 'cantidad_nueva', width: 150},
        ];
        this.productosML.cols = columns;
        this.productosML.allColumns = columns;
    }

    updateValue(event, cell, rowIndex) {
        if (cell == 'cantidad_nueva') {
            this.editing[rowIndex + '-' + cell] = false;
            this.listarlotesProducto[rowIndex][cell] = this.listarlotesProducto[rowIndex].existencia_actual + event;
            this.listarlotesProducto = [...this.listarlotesProducto];
        }else if (cell == 'cantidad_restar'){
            this.editing[rowIndex + '-' + cell] = false;
            this.listarlotesProducto[rowIndex]['cantidad_nueva'] = this.listarlotesProducto[rowIndex].existencia_actual - event;
            this.listarlotesProducto[rowIndex][cell] = event;
            this.listarlotesProducto = [...this.listarlotesProducto];
        }else {
            this.editing[rowIndex + '-' + cell] = false;
            this.listarlotesProducto[rowIndex][cell] = event;
            this.listarlotesProducto = [...this.listarlotesProducto];
        }
    }

    async asignar(campo:string, $event){
        this[campo] = $event;
    }

    validaMultiple(campo:string, producto: any){

        if (campo == 'tituloSpan') {
            if (producto.existencia_actual != 0) {
                this[campo] = 'Click para editar'
                return this[campo]
            } else {
                this[campo] = ''
                return this[campo]
            }
        }else if (campo == 'cursorInput'){
            if (producto.existencia_actual != 0) {
                this[campo] = ''
                return this[campo]
            }else{
                this[campo] = 'cursor: not-allowed;'
                return this[campo]
            }
        }
    }


    async guardarExistenciaBodega(){

        let fecha = new Date();
        fecha.setDate(fecha.getDate() + 1)

        let fechaCrearLote = formatDate(this.fechaCrearLote, 'yyyy-MM-dd', 'en-US')
        let fechaPermitida = formatDate(fecha,'yyyy-MM-dd', 'en-US')

        if (fechaCrearLote >= fechaPermitida) {
            if (this.codigoLote != '') {
                let obj = {
                    empresaSeleccionada: this.empresaId,
                    centroUtilidadSeleccionado: this.centroUtilidadId,
                    bodegaSeleccionada: this.bodegaId,
                    codigoProducto: this.codigoProducto,
                    filtro: {fechaVencimiento: fechaCrearLote, codigoLote: this.codigoLote}
                }

                const response = await this.kardexService.post('guardarExistenciaBodega', obj)
                if(this._snackBar.valError(response)) return;

                if(!response.error){
                    this._snackBar.open('Se inserto lote correctamente', 's')
                    await this.consultarExistenciasProducto()
                    this.inicializarTabla()
                    this.tabla.resizeTable(200);
                }
            }else{
                this._snackBar.open('El codigo es requerido ', 'e')
            }
        }else{
            this._snackBar.open('La fecha de vencimiento no es válida', 'e')
        }



    }

}
