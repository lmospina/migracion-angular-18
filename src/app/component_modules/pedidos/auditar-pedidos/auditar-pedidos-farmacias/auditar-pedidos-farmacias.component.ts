import { Component, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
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
export class AuditarPedidosFarmaciasComponent implements OnInit, AfterViewInit {

    pedidos:Array<any> = [];
    loading:boolean = false;
    page = {...this.tabla.pagination};
    columnas:any = {...this.tabla.columnas};
    filtroBusqueda:string = '';
    rolUsuario:any = JSON.parse(localStorage.getItem("usuario") || '{}').rol;
    @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;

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

    ngAfterViewInit(): void {
        const item = this.my_table_.nativeElement;
        new ResizeObserver((entries) => {
            this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
        }).observe(item);
     }


    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: 'Estado Separación', prop: 'descripcion_estado_separacion' , porcent: 10},
            {name: 'Pedido', porcent: 6},
            {name: 'Farmacia', prop: 'nombre_farmacia', porcent: 12},
            {name: 'Bodega', prop: 'nombre_bodega', porcent: 10},
            {name: 'Zona', prop: 'nose', porcent: 10},
            {name: 'Separador - Auditor', porcent: 20, val: (row) => `${row.separador_responsable} - ${row.auditor_responsable}`},
            {name: 'Observación', prop: 'observacion', porcent: 20},
            {name: 'Fecha Separación', prop: 'fecha_separacion_pedido', porcent: 7},
            {name: 'Opc', porcent: 5},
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
