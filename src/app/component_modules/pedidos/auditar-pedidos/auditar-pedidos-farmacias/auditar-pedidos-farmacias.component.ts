import { Component, OnInit } from '@angular/core';
import Tabla from '../../../../helpers_g/tabla';
import { Router } from "@angular/router";
import Form from '../../../../helpers_g/form';
import { AuditarPedidosService } from '../../../../services/pedidos/auditar-pedidos/auditar-pedidos.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';

@Component({
  selector: 'app-auditar-pedidos-farmacias',
  templateUrl: './auditar-pedidos-farmacias.component.html',
  styleUrls: ['./auditar-pedidos-farmacias.component.scss']
})
export class AuditarPedidosFarmaciasComponent implements OnInit {

    pedidos:Array<any> = [];
    loading:boolean = false;
    page = {...this.tabla.pagination};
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
            {name: 'Vendedor', prop: 'nombre_vendedor', width: 100},
            {name: 'Separador - Auditor', width: 250, val: (row) => `${row.separador_responsable} - ${row.auditor_responsable}`},
            {name: 'Observación', prop: 'observacion', width: 250},
            {name: 'Fecha Separación', prop: 'fecha_separacion_pedido', width: 150},
            {name: 'Opciones', width: 100},
        ];
        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        await this.listarPedidos();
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
        this.loading = true;
        const listado = await this.srvc.get('consultarDocumentosTemporalesFarmacias', { terminoBusqueda: this.filtroBusqueda, pagina: this.page.number});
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
    auditar(pedido) {
        if (!pedido.auditor_usuario_id || pedido.auditor_usuario_id == this.rolUsuario.usuario_id)
            this.router.navigateByUrl(`/pedidos/AuditoriaPedidosFarmacias`, { state: {pedido} });
    }

    toggle(col) {
        const isChecked = this.isChecked(col);

        if (isChecked) {
            this.columnas.cols = this.columnas.cols.filter(c => {
            return c.name !== col.name;
            });
        } else {
            this.columnas.cols = [...this.columnas.cols, col];
        }
    }

    isChecked(col) {
        return (
          this.columnas.cols.find(c => {
            return c.name === col.name;
          }) !== undefined
        );
    }

}
