import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import Tabla from '../../../../../helpers_g/tabla';
import  { NgDialogAnimationService }  from '../../../../../services/dialog.service';
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import { AuditarPedidosService } from '../../../../../services/pedidos/auditar-pedidos/auditar-pedidos.service';
import { DialogConfirmarComponent } from '../../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';

@Component({
  selector: 'app-seleccion-lotes',
  templateUrl: './seleccion-lotes.component.html',
  styleUrls: ['./seleccion-lotes.component.scss']
})
export class SeleccionLotesComponent implements OnInit {

    columnas:any = {...this.tabla.columnas};
    loading: boolean = false;
    productos:Array<any> = [];

    constructor(
        public dialogRef: MatDialogRef<SeleccionLotesComponent>,
        @Inject(MAT_DIALOG_DATA) public pedido: any,
        private service: AuditarPedidosService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public dialog: NgDialogAnimationService,
    ) {
        this.inicializarTabla();
     }


    ngOnInit(): void {
        this.consultarDisponibilidadProducto();
    }

    inicializarTabla() {
        let columnas:any = [
            {name: 'Lote', prop: 'lote', width: 100},
            {name: 'F. Vencimiento', prop: 'fecha_vencimiento', width: 100},
            {name: 'Existencia', prop: 'existencia_actual', width: 100},
            {name: 'Disponible', prop: 'disponible', width: 100},
            {name: 'Cantidad', width: 100},
            {name: 'Opciones', prop: '', width: 200},
        ];
        this.columnas.cols = columnas;
    }

    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async buscarItemsTemporal() {
        const listado = await this.service.post('buscarItemsTemporal', { docTempId: this.pedido.temporal.documento_temporal_id, terminoBusqueda: this.pedido.producto.codigo_producto, filtro: {codigoProducto: true}});
        if(this._snackBar.valError(listado)) return;
        this.productos = listado.payload;
        this.pedido.disponibilidad.existenciasProductos = this.marcarSeparados(this.pedido.disponibilidad?.existenciasProductos);

    }

    async consultarDisponibilidadProducto(){
        this.service.comunicacionesService.showLoader();
        let disponibilidad = await this.service.get('consultarDisponibilidadProducto', {numeroPedido: this.pedido.numero_pedido ,codigoProducto: this.pedido.producto.codigo_producto , identificador: this.pedido.esCliente ? 'CL' : 'FM'})
        this.service.comunicacionesService.hideLoader();
        if(this._snackBar.valError(disponibilidad)) return {};
        if(disponibilidad?.payload){
            this.pedido.disponibilidad = disponibilidad?.payload;
            await this.buscarItemsTemporal();
        }
        console.log('pedido.disponibilidad?.disponibilidad_bodega ::::::::::::::::::::', this.pedido.disponibilidad?.disponibilidad_bodega);
    }

    marcarSeparados(lotes) {
        if(this.productos?.length){
            lotes = lotes.map(lote => {
                let _prod = this.productos.find(item => lote.codigo_producto == item.codigo_producto && lote.lote == item.lote && lote.fecha_vencimiento == item.fecha_vencimiento)
                if(_prod) {
                    lote.seleccionado = true;
                    lote.item_id = _prod.item_id;
                    lote.cantidad = _prod.cantidad_ingresada;
                } else {
                    lote.seleccionado = false;
                    lote.item_id = null;
                    lote.cantidad = '';
                }
                return lote;
            })
        }
        console.log('lotes :::::::::::::::::::::::::::::::::::::', lotes);

        return lotes;
    }


    async anularSeparacion(row){
        let response = await this.service.post('eliminarProductoDocumentoTemporal', {itemId: row.item_id, documentoTemporalId: this.pedido.temporal.documento_temporal_id, codigoProducto: row.codigo_producto});
        if(this._snackBar.valError(response)) return false;
        this._snackBar.open('Se ha eliminado correctamente el producto');
        await this.consultarDisponibilidadProducto();
    }

    async agregarItemADocumento(row){
        let response = await this.service.post('detalleDocumentoTemporalConValidacionCantidadIngresada', {
            docTmpId: this.pedido.temporal.documento_temporal_id,
            codigoProducto: row.codigo_producto,
            lote: row.lote,
            fechaVencimiento: row.fb,
            cantidadIngresada: row.cantidad,
            valorUnitario: this.pedido.producto.valor_unitario,
            iva: this.pedido.producto.porcentaje_iva,
            totalCosto:  this.pedido.producto.valor_unitario * row.cantidad,
            totalCostoPedido: this.pedido.producto.valor_unitario,
            cantidadSolicitada: this.pedido.producto.cantidad_solicitada,
            validar: true
        });
        if(this._snackBar.valError(response)) return false;
        this._snackBar.open('Se ha agregado el producto correctamente')
        console.log('response.payload?.docTmpId :::::::::::::::::::::::::::::::', response.payload?.itemId);
        return response.payload?.itemId;
    }

}
