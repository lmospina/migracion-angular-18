import { Component, OnInit } from '@angular/core';
import Tabla from '../../../../helpers_g/tabla';
import { Router } from "@angular/router";
import Form from '../../../../helpers_g/form';
import { AuditarPedidosService } from '../../../../services/pedidos/auditar-pedidos/auditar-pedidos.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';

@Component({
  selector: 'app-listar-despachos',
  templateUrl: './listar-despachos.component.html',
  styleUrls: ['./listar-despachos.component.scss']
})
export class ListarDespachosComponent implements OnInit {

    pedidos:Array<any> = [];
    columnas:any = {...this.tabla.columnas};
    filtroBusqueda:string = '';
    tiposBusqueda:Array<any> = [
        { text: "Prefijo", value: 0, placeholder: "Prefijo" },
        { text: "Numero", value: 1, placeholder: "Numero"},
    ];
    page = {
        number: 1,
        limit: 17,
        count: 34,
        offset: 0,
    };
    loading:boolean = false;
    tipoBusqueda:any = this.tiposBusqueda[1];
    fechaInicial:string = "";
    fechaFinal:string = "";

    constructor(
        private srvc: AuditarPedidosService,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        private router: Router,
        public form: Form,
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
            {name: 'Empresa', prop: 'razon_social' , width: 150},
            {name: 'Prefijo', prop: 'prefijo', width: 100},
            {name: 'Numero', prop: 'numero', width: 100},
            {name: 'Multiple', width: 450 , val: (data)=> (data.es_pedido_destino) ? data.es_pedido_destino : (data.es_pedido_final) ? data.es_pedido_final: (data.es_pedido_origen) ? data.es_pedido_origen : 'No Multiple'},
            {name: 'Fecha Registro', prop: 'fecha_registro', width: 150},
            {name: 'Opciones', width: 100},
        ];
        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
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
        const listado = await this.srvc.get('listarDespachosAuditados', {
            tipoBusqueda: this.tipoBusqueda.value,
            pagina: this.page.number,
            filtroBusqueda: this.filtroBusqueda,
            fechaInicial: this.fechaInicial,
            fechaFinal: this.fechaFinal,
            registroUnico: false
        });
        this.loading = false;
        if(this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;
        console.log('this.pedidos :::::::::::::::::::::::', listado.payload);

        await this.inicializarTabla();
    }


    async imprimirDespacho(row){
        let reporte = await this.srvc.get('imprimirDocumentoDespacho', {numero: row.numero, prefijo: row.prefijo});
        console.log('reporte.payload', reporte.payload);
        if(this._snackBar.valError(reporte)) return;
        var response_html = reporte.payload.namePdf.replace('.pdf', '.html')
        let namePdf = '../../../../assets/documents_generated/generals/'+response_html
        window.open(namePdf, '_blank')
    }

    async visualizarPedido(row){
        this.router.navigateByUrl(`/pedidos/VisualizarPedido`, { state: {numeroPedido: row.pedido, visualizacion: true} });
    }

    async imprimirPlanilla(row){
        let reporte = await this.srvc.get('reportePlanillaDespachoPedido', {numero: row.numero, prefijo: row.prefijo});
        console.log('reporte.payload', reporte.payload);
        if(this._snackBar.valError(reporte)) return;
        let namePdf = '../../../../assets/documents_generated/generals/'+reporte.payload.namePdf
        window.open(namePdf, '_blank')
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.page.number > event.offset + 1) this.page.count -= this.page.limit
        else this.page.count += this.page.limit
        this.page.number = event.offset + 1;
        await this.listarPedidos();
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

    async sincronizarDespacho(row){
        console.log('log :::::::::', row);
        let sinc;
        this.srvc.comunicacionesService.showLoader()
        if(row.tipo_id_tercero == 'CC' && row.tercero_id == '5515511')
            sinc = await this.srvc.post('crearTemporalDocumentoDespacho', {numero: row.numero, prefijo: row.prefijo, numeroPedido: row.pedido, tipoIdTercero: row.tipo_id_tercero, terceroId: row.tercero_id,});
        else
            sinc = await this.srvc.post('sincronizarDocumentoDespacho', {numero: row.numero, prefijo: row.prefijo, numeroPedido: row.pedido, tipoPedido: row.tipo_pedido});
        this.srvc.comunicacionesService.hideLoader();
        console.log('reporte.payload', sinc);
        if(this._snackBar.valError(sinc)) return;
        this._snackBar.open(sinc.payload)
    }

    // toggle(col) {
    //     const isChecked = this.isChecked(col);

    //     if (isChecked) {
    //         this.columnas.cols = this.columnas.cols.filter(c => {
    //         return c.name !== col.name;
    //         });
    //     } else {
    //         this.columnas.cols = [...this.columnas.cols, col];
    //     }
    // }

    // isChecked(col) {
    //     return (
    //       this.columnas.cols.find(c => {
    //         return c.name === col.name;
    //       }) !== undefined
    //     );
    // }

}
