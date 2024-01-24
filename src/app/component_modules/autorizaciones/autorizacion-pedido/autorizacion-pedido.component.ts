import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from "@angular/router";
import { AutorizacionesProductosService } from '../../../services/autorizaciones/autorizaciones-productos/autorizaciones-productos.service';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import Tabla from '../../../helpers_g/tabla';
import { DialogConfirmarComponent } from '../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
import  { NgDialogAnimationService }  from '../../../services/dialog.service';


@Component({
  selector: 'app-autorizacion-pedido',
  templateUrl: './autorizacion-pedido.component.html',
  styleUrls: ['./autorizacion-pedido.component.scss']
})
export class AutorizacionPedidoComponent implements OnInit {

    pedido:any;
    tipoPedido:any;
    productos:Array<any> = [];
    columnas:any = {...this.tabla.columnas};

    constructor(
        private srvc: AutorizacionesProductosService,
        private location: Location,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public dialog: NgDialogAnimationService,
        private router: Router,
    ) { }

    ngOnInit(): void {
        const state:any = this.location.getState();
        console.log('state.pedido ::::::::', state.pedido);
        if(state?.pedido){
            this.pedido = state.pedido;
            this.tipoPedido = state.tipoPedido;
            this.listarProductos();
            this.inicializarTabla();
        }




    }

    /**
      * +Descripcion: obtiene el listado de productos audtitados
      * @returns {void}
    */
     async listarProductos() {
        const listado = await this.srvc.get('listarProductosBloqueados', { terminoBusqueda: this.pedido.pedido_id, pagina: 1, tipoPedido: this.tipoPedido, detalles: '1'});
        if(this._snackBar.valError(listado)) return;
        this.productos = listado.payload;
    }


    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: 'Estado Actual' , width: 20},
            {name: 'Codigo', prop: 'codigo_producto', width: 50},
            {name: 'Descripción', prop: 'descripcion_producto', width: 200},
            {name: 'Estado Producto' , width: 30},
            {name: 'Cantidad', prop: 'numero_unidades' , width: 30},
            {name: 'Fecha', prop: 'fecha_verificacion' , width: 30},
            {name: 'Response', prop: 'usuario_verifica' , width: 30},
            {name: 'Opciones', width: 30},


        ];
        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }

    onEstdoPedido(estado, producto){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: `Desea ${estado == 1 ? 'Aprobar' : 'Denegar'} el producto?`, mensaje: `Recuerde que una vez registrada la autorizacion no puede ser modificado?`} });
        dialogRef.afterClosed().subscribe(async result => {
            if(typeof result == 'boolean'){
                this.autorizacionPedido(estado, producto)
            }

        })
    }

    async autorizacionPedido(estado, producto){
        let response = await this.srvc.post('modificarAutorizacionProductos', {estado, autorizacionId: producto.autorizaciones_productos_pedidos_id, numeroPedido: producto.pedido_id, tipoPedido: this.tipoPedido});
        if(this._snackBar.valError(response)) return;
        this._snackBar.open(`Se ha ${estado == 1 ? 'aprobado' : 'dengado'} coreectamente el producto`)
        producto.estado = estado + '';
        if(response.payload.finalizado === true) this.volver();
        console.log('response ::::::::::::::::::', response);
    }

    volver(){
        this.router.navigate(['/autorizaciones/#/AutorizacionesProductos']);
    }



}
