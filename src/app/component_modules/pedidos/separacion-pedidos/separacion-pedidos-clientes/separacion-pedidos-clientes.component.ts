import { Component, OnInit } from '@angular/core';
import Fecha from '../../../../helpers_g/fecha';
import Texto from '../../../../helpers_g/texto';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import { SeparacionProductosService } from '../../../../services/pedidos/separacion-productos/separacion-productos.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';

@Component({
  selector: 'app-separacion-pedidos-clientes',
  templateUrl: './separacion-pedidos-clientes.component.html',
  styleUrls: ['./separacion-pedidos-clientes.component.scss']
})
export class SeparacionPedidosClientesComponent implements OnInit {

    pedidos:Array<any> = [];
    columnas:any = {...this.tabla.columnas};
    filtroBusqueda:string = '';

    constructor(
        private service: SeparacionProductosService,
        public dialog: NgDialogAnimationService,
        public form: Form,
        public fecha: Fecha,
        public tabla: Tabla,
        public texto: Texto,
        private _snackBar: SnackBarService,) { }

    ngOnInit(): void {

    }



    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: 'Separador', prop: 'separador', width: 350},
            {name: 'Estado Actual', width: 100},
            {name: 'Urgencia', prop: 'urgencia', width: 50},
            {name: 'Pedido', prop: 'numero_pedido', width: 50},
            {name: 'bodega', prop: 'Bodega', width: 100},
            {name: '# Productos', prop: 'numero_producto', width: 40},
            {name: '# Unidades', prop: 'unidades_x_producto', width: 40},
            {name: 'Fecha', prop: 'fecha_registro', width: 150},
            {name: 'Fecha Asignacion', prop: 'fecha_asignacion', width: 150},
            {name: 'Zona', prop: 'zona', width: 100},
            {name: 'Pendiente', prop: 'pendiente' , width: 40},
        ];
        this.columnas.cols = columns;
    }



    /**
      * +Descripcion: funcion que es llamada al buscar pedidos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
    async buscadorPedidos(event: any) {
        console.log('Entro ::::::::::::::');

        if (this.form.enterOrNoButton(event.which))
            await this.listarPedidos();
    }


    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async listarPedidos() {
        const listado = await this.service.get('listaPedidosClientesOperarioBodega', { terminoBusqueda: this.filtroBusqueda, pagina: 1, tipo: 'asignados'});
        if(this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;
        await this.inicializarTabla();
    }



}
