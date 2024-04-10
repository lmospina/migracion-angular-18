import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
// import {FormBuilder, FormGroup, Validators} from '@angular/forms';
// import { global } from '../../../../helpers_g/global';
import Form from '../../../../helpers_g/form';
import { Location } from '@angular/common';
import Fecha from '../../../../helpers_g/fecha';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';
// import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { SeparacionProductosService } from '../../../../services/pedidos/separacion-productos/separacion-productos.service';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SelcccionarLoteComponent } from './selcccionar-lote/selcccionar-lote.component';
import { FinalizarSeparacionComponent } from './finalizar-separacion/finalizar-separacion.component';
import { JustificarPendienteComponent } from './justificar-pendiente/justificar-pendiente.component';


@Component({
  selector: 'app-separar-pedidos',
  templateUrl: './separar-pedidos.component.html',
  styleUrls: ['./separar-pedidos.component.scss']
})
export class SepararPedidosComponent implements OnInit {
    readonly CLE = 1;
    readonly FSA = 2;
    pedido:any;
    temporal:any;
    tipo:number;
    columnas:any = {...this.tabla.columnas};
    justificaciones = [];

    constructor(
        private service: SeparacionProductosService,
        private route: ActivatedRoute,
        public dialog: NgDialogAnimationService,
        public form: Form,
        public fecha: Fecha,
        public tabla: Tabla,
        public texto: Texto,
        private location: Location,
        private _snackBar: SnackBarService,) { }

    ngOnInit(): void {
        this.route.data.subscribe((data) => {
            console.log('data *******************', data)
            this.tipo = data.tipo;
        });
        const state:any = this.location.getState();
        console.log('state *******************', state)
        if(state.pedido)
            this.pedido = state.pedido;

        if(this.pedido){
            this.obtenerDetallePedido();
            this.obtenerJustificaciones();
            this.inicializarTabla();
            this.traerDocumentoTemporal();
        }
    }

    inicializarTabla() {
        let width = 90;
        let columnas:any = [
            {name: 'Codigo', prop: 'codigo_producto', width},
            {name: 'Descripción', prop: 'descripcion_producto', width: 300},
            {name: 'Cantidad Solicitada', prop: 'cantidad_solicitada', width: 150},
            {name: 'Cantidad pendiente', prop: 'cantidad_pendiente', width: 150},
            // {name: 'Justificacion', prop: '', width: 150},
            {name: 'Opciones', prop: '', width: 150},
        ];
        this.columnas.cols = columnas;
    }

    async mostrarDetallePedidos(){
        await  this.traerDocumentoTemporal();
        if(this.temporal?.documento_temporal_id && this.temporal?.lista_productos?.length){
            let dialogRef =  this.dialog.open(FinalizarSeparacionComponent, {
                data: {
                    ...this.pedido,
                    temporal: this.temporal,
                    esCliente: this.CLE == this.tipo,
                },
                height: '100%',
                width: '60%',
                panelClass:'icon-outside',
                animation: { to: 'bottom' },
                disableClose: true
            });
            dialogRef.afterClosed().subscribe(async result => {
                await this.obtenerDetallePedido()
                await this.traerDocumentoTemporal();
            })
        } else
            this._snackBar.open('No se han separado productos', 'e');

    }

    async traerDocumentoTemporal(){
        let response:any = await this.service.get(this.tipo == this.CLE ? 'consultarDocumentoTemporalClientes' : 'consultarDocumentoTemporalFarmacias' , {numeroPedido: this.pedido.numero_pedido});
        if(this._snackBar.valError(response)) return;
        this.temporal = null;
        if(response.payload){
            this.temporal = response.payload;
            this.temporal.lista_productos.forEach(el => {
                if(el.justificacion){
                    let producto = this.pedido.lista_productos.find(item => item.codigo_producto == el.codigo_producto);
                    if(producto) producto.justificacion = el.justificacion;
                }
            })
        }
    }


    /**
      * Descripcion: Abre el modal con el cual se va a hacer la asignaicón
      * @returns {void}
    */
    async abrirModalSeparar(producto){
        this.service.comunicacionesService.showLoader();
        let disponibilidad = await this.consultarDisponibilidadProducto(producto);
        this.service.comunicacionesService.hideLoader();
        if(!disponibilidad?.existenciasProductos?.length){
            this._snackBar.open('No hay lotes disponibles');
        } else {
            if(this._snackBar.valError(disponibilidad)) return;
            let dialogRef =  this.dialog.open(SelcccionarLoteComponent, {
                data: {
                    ...this.pedido,
                    producto,
                    disponibilidad: disponibilidad,
                    temporal: this.temporal,
                    esCliente: this.CLE == this.tipo,
                },
                height: 'auto',
                width: '60%',
                panelClass:'icon-outside',
                animation: { to: 'bottom' },
                disableClose: true
            });
            dialogRef.afterClosed().subscribe(async result => {
                await this.obtenerDetallePedido()
                await this.traerDocumentoTemporal();
            })
        }

    }


    /**
      * Descripcion: Abre el modal con el cual se va a hacer la justificación del pendiente
      * @returns {void}
    */
     async ventanaJustificaciones(producto){
        if(!this.temporal?.documento_temporal_id){
            this._snackBar.open('Primero separe un producto para que se cree el temporal', 'w')
        } else {
            this.service.comunicacionesService.showLoader();
            let disponibilidad = await this.consultarDisponibilidadProducto(producto);
            this.service.comunicacionesService.hideLoader();
            if(producto.cantidad_pendiente != '0' && disponibilidad){
                let dialogRef =  this.dialog.open(JustificarPendienteComponent, {
                    data: {
                        ...this.pedido,
                        producto,
                        temporal: this.temporal,
                        justificaciones: this.justificaciones,
                        esCliente: this.CLE == this.tipo,
                        disponibilidad
                    },
                    height: 'auto',
                    width: '60%',
                    panelClass:'icon-outside', animation: { to: 'bottom' }, disableClose: true
                });
                dialogRef.afterClosed().subscribe(async result => {
                    await this.obtenerDetallePedido()
                    await this.traerDocumentoTemporal();
                })
            }
        }

    }

    async consultarDisponibilidadProducto(producto){
        let disponibilidad = await this.service.get('consultarDisponibilidadProducto', {numeroPedido: this.pedido.numero_pedido ,codigoProducto: producto.codigo_producto , identificador: this.tipo == this.CLE ? 'CL' : 'FM'})
        if(this._snackBar.valError(disponibilidad)) return {};
        return disponibilidad.payload;
    }


    async obtenerDetallePedido(){
        let detalle = await this.service.get(this.tipo == this.CLE ? 'obtenerDetallePedidoOperarioBodegaClientes' : 'obtenerDetallePedidoOperarioBodegaFarmacias', {numeroPedido: this.pedido.numero_pedido})
        if(this._snackBar.valError(detalle)) return {};
        this.pedido.lista_productos = detalle.payload?.length ? detalle.payload : [];
    }

    async obtenerJustificaciones(){
        let justificaciones = await this.service.get('obtenerJustificaciones', {})
        if(this._snackBar.valError(justificaciones)) return {};
        this.justificaciones = justificaciones.payload;
    }







    // marcarSeparados(){
    //     //Hay temporal disponible
    //     if (this.temporal) {

    //         //Se separaron todos los lotes
    //         // if (!producto && pedido.getTemporalId() !== 0) {
    //         //     AlertService.mostrarVentanaAlerta("Separación", "No hay mas productos por separar, favor revisar el detalle del temporal");
    //         //     return;
    //         // }
    //         for (var i in lotes) {
    //             var lote = lotes[i];

    //             for (var ii in pedido.getProductos()) {
    //                 var _producto = pedido.getProductos()[ii];
    //                 var _lote = _producto.getLotesSeleccionados()[0];
    //                 if (_lote.getCodigo() === lote.getCodigo() && _lote.getFechaVencimiento() === lote.getFechaVencimiento()
    //                         && _producto.getCodigoProducto() === producto.getCodigoProducto()) {
    //                     lote.setSeparado(true);
    //                     break;
    //                 }

    //             }
    //         }
    //     }
    // }
}
