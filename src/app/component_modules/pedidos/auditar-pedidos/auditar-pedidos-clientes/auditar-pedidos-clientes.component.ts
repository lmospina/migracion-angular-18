import { Component, OnInit } from '@angular/core';
import Tabla from '../../../../helpers_g/tabla';
import { Router } from "@angular/router";
import Form from '../../../../helpers_g/form';
import { AuditarPedidosService } from '../../../../services/pedidos/auditar-pedidos/auditar-pedidos.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';

@Component({
  selector: 'app-auditar-pedidos-clientes',
  templateUrl: './auditar-pedidos-clientes.component.html',
  styleUrls: ['./auditar-pedidos-clientes.component.scss']
})
export class AuditarPedidosClientesComponent implements OnInit {

    pedidos:Array<any> = [];
    columnas:any = {...this.tabla.columnas};
    filtroBusqueda:string = '';
    rolUsuario:any = JSON.parse(localStorage.getItem("usuario") || '{}').rol;

    constructor(
        private srvc: AuditarPedidosService,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        private router: Router,
        public form: Form,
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
            {name: 'Estado Separación', prop: 'descripcion_estado_separacion' , width: 150},
            {name: 'Pedido', width: 100},
            {name: 'Multiple', width: 350 , val: (data)=> (data.es_pedido_destino) ? data.es_pedido_destino : (data.es_pedido_final) ? data.es_pedido_final: (data.es_pedido_origen) ? data.es_pedido_origen : 'No Multiple'},
            {name: 'Cliente', prop: 'nombre_cliente', width: 300},
            {name: 'Vendedor', prop: 'nombre_vendedor', width: 200},
            {name: 'Separador', prop: 'nombre_operario', width: 200},
            {name: 'Auditor', prop: 'nombre_responsable', width: 200},
            {name: 'Fecha Separación', prop: 'fecha_separacion_pedido', width: 150},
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
        if (this.form.enterOrNoButton(event.which)) await this.listarPedidos();
    }


    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async listarPedidos() {
        const listado = await this.srvc.get('consultarDocumentosTemporalesClientes', { terminoBusqueda: this.filtroBusqueda, pagina: 1});
        if(this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;
        await this.inicializarTabla();
    }


    /**
      * +Descripcion: Redireciona la vista de separacion
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
    auditar(pedido) {
        if (!pedido.auditor_usuario_id || pedido.auditor_usuario_id == this.rolUsuario.usuario_id)
            this.router.navigateByUrl(`/pedidos/%23/AuditoriaPedidosClientes`, { state: {pedido} });
    }

}
