import { Component, OnInit } from '@angular/core';
import Fecha from '../../../../helpers_g/fecha';
import Texto from '../../../../helpers_g/texto';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import { Router } from "@angular/router";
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
    loading:boolean = false;
    columnas:any = {...this.tabla.columnas};
    filtroBusqueda:string = '';
    tiposBusqueda:Array<any> = [
        { text: "asignados", placeholder: "Asignados"},
        { text: "temporales", placeholder: "Temporales" },
    ];
    tipoBusqueda:any = this.tiposBusqueda[0];

    constructor(
        private service: SeparacionProductosService,
        public dialog: NgDialogAnimationService,
        public form: Form,
        public fecha: Fecha,
        public tabla: Tabla,
        public texto: Texto,
        private router: Router,
        private _snackBar: SnackBarService,) { }

    ngOnInit(): void {
        this.listarPedidos();
    }



    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: 'Pedido', prop: 'numero_pedido' , width: 100},
            {name: 'Multiple', width: 500 , val: (data)=> (data.es_pedido_destino) ? data.es_pedido_destino : (data.es_pedido_final) ? data.es_pedido_final: (data.es_pedido_origen) ? data.es_pedido_origen : 'No Multiple'},
            {name: 'Cliente', prop: 'nombre_cliente', width: 500},
            {name: 'Productos', width: 180, val: (row) => row.lista_productos?.length || 0},
            {name: 'Opciones', width: 100},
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
        this.loading = true;
        const listado = await this.service.get('listaPedidosClientesOperarioBodega', { terminoBusqueda: this.filtroBusqueda, pagina: 1, tipo: this.tipoBusqueda.text});
        this.loading = false;
        if(this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;
        await this.inicializarTabla();
    }

    /**
      * +Descripcion: Redireciona la vista de separacion
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async separar(pedido) {
        console.log('pedido ::::::::::::::::', pedido);
        this.router.navigateByUrl(`/pedidos/SepararcionClientes`, { state: {pedido} });
    }



}
