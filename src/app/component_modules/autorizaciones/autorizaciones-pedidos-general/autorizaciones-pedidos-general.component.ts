import { Component, OnInit, Input } from '@angular/core';
import Tabla from '../../../helpers_g/tabla';
import { Router } from "@angular/router";
import Form from '../../../helpers_g/form';
import { AutorizacionesProductosService } from '../../../services/autorizaciones/autorizaciones-productos/autorizaciones-productos.service';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import  { NgDialogAnimationService }  from '../../../services/dialog.service';
import { global } from '../../../helpers_g/global';

@Component({
  selector: 'app-autorizaciones-pedidos-general',
  templateUrl: './autorizaciones-pedidos-general.component.html',
  styleUrls: ['./autorizaciones-pedidos-general.component.scss']
})
export class AutorizacionesPedidosGeneralComponent implements OnInit {

    pedidos:Array<any> = [];
    columnas:any = {...this.tabla.columnas};
    filtroBusqueda:string = '';
    rolUsuario:any = JSON.parse(localStorage.getItem("usuario") || '{}').rol;
    @Input() tipoPedido = "";

    permisos:any = {
        cambiarEstado: global.obtenerPermiso(this.srvc.modulo.opciones, 'sw_cambiar_estado')
    }

    constructor(
        private srvc: AutorizacionesProductosService,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        private router: Router,
        public form: Form,
        private _snackBar: SnackBarService) { }

    ngOnInit(): void {
        console.log('tipoPedido :::::::::', this.tipoPedido);
        console.log('epa ::::::::', this.srvc.modulo);


        this.listarProductos();
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: 'Estado Actual' , width: 100},
            {name: 'Cliente / Farmacia', prop: 'nombre_tercero', width: 900},
            {name: 'Pedido', prop: 'pedido_id', width: 100},
            {name: 'Fecha', prop: 'fecha_solicitud', width: 150},
        ];
        if(this.permisos.cambiarEstado) columns.push({name: 'Opciones', width: 100})
        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }


    /**
      * +Descripcion: funcion que es llamada al buscar pedidos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
    async buscadorPedidos(event: any) {
        if (this.form.enterOrNoButton(event.which)) await this.listarProductos();
    }


    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async listarProductos() {
        const listado = await this.srvc.get('listarProductosBloqueados', { terminoBusqueda: this.filtroBusqueda, pagina: 1, tipoPedido: this.tipoPedido, detalles: '0'});
        if(this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;
        await this.inicializarTabla();
    }


    /**
      * +Descripcion: Redireciona la vista de separacion
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
    autorizar(pedido) {
        this.router.navigateByUrl(`/autorizaciones/%23/AutorizacionesDetalle`, { state: {pedido, tipoPedido: this.tipoPedido} });
    }

}
