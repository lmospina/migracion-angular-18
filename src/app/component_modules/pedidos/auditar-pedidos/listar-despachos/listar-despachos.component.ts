import { Component, OnInit } from '@angular/core';
import Tabla from '../../../../helpers_g/tabla';
import { Router } from "@angular/router";
import Form from '../../../../helpers_g/form';
import { AuditarPedidosService } from '../../../../services/pedidos/auditar-pedidos/auditar-pedidos.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { CLIENTES_ESPECIALES_SINCRONIZACION } from '@shared/Constants';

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

    detalleAuditado: any
    docTemporalId: any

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
        // console.log('this.pedidos :::::::::::::::::::::::', listado.payload);

        await this.inicializarTabla();
    }


    async imprimirDespacho(row){
        let reporte = await this.srvc.get('imprimirDocumentoDespacho', {numero: row.numero, prefijo: row.prefijo});
        // console.log('reporte.payload', reporte.payload);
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
        // console.log('reporte.payload', reporte.payload);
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

        // console.log('log :::::::::', row);
        let sinc;
        this.srvc.comunicacionesService.showLoader();
        let config = CLIENTES_ESPECIALES_SINCRONIZACION[`${row.tipo_id_tercero}-${row.tercero_id}`];
        // if((row.tipo_id_tercero == 'CC' && row.tercero_id == '5515511') || (row.tipo_id_tercero == 'NIT' && row.tercero_id == '153') || (row.tipo_id_tercero == 'NIT' && row.tercero_id == '0000155') || (row.tipo_id_tercero == 'CC' && row.tercero_id == '84') || (row.tipo_id_tercero == 'NIT' && row.tercero_id == '151') || (row.tipo_id_tercero == 'NIT' && row.tercero_id == '0000973') || (row.tipo_id_tercero == 'NIT' && row.tercero_id == '0000974')){
        if(config){


            let obj2 = {
                numero: row.numero, 
                prefijo: row.prefijo,
                tipo_id_tercero: row?.tipo_id_tercero,
                tercero_id: row?.tercero_id,
                documento_compra: row.pedido,  
            }
            
            let sincronizacion = await this.srvc.post('integracionDocumentoDespachoAlba', obj2, 'bodegas')
            this.srvc.comunicacionesService.hideLoader()
            if(this._snackBar.valError(sincronizacion, 9000)) return []
            this._snackBar.open('Despacho Integrado Correctamente')
            return false;

            // let bodega_documento_id = config.bodegaDocumentoId;
            // let validaTipoDocTmp = config.valida;
            // if (row.tercero_id == '5515511') {
            //     validaTipoDocTmp = '1'
            //     bodega_documento_id = 11513
            // }else if (row.tercero_id == '153'){
            //     validaTipoDocTmp = '2'
            //     bodega_documento_id = 11674
            //     // bodega_documento_id = 1434
            // }else if (row.tercero_id == '0000155'){
            //     validaTipoDocTmp = '3'
            //     bodega_documento_id = 11684 //prod
            //     // bodega_documento_id = 1434
            // }else if (row.tercero_id == '84'){
            //     validaTipoDocTmp = '4'
            //     bodega_documento_id = 1618 //prod
            //     // bodega_documento_id = 1624 //Pruebas
            // }else if (row.tercero_id == '151'){
            //     validaTipoDocTmp = '5'
            //     bodega_documento_id = 11688 //prod
            //     // bodega_documento_id = 1624 //Pruebas
            // } else if (row.tercero_id == '0000973'){
            //     validaTipoDocTmp = '6'
            //     bodega_documento_id = 11725 //prod
            // } else if (row.tercero_id == '0000974'){
            //     validaTipoDocTmp = '7'
            //     bodega_documento_id = 11750 //prod
            // }
            
            
            // let resultDetalleAuditado = await this.detalleDocumentoAuditado(obj2)
            // let parametros = {
            //     productosLength: resultDetalleAuditado.length,
            //     productos: resultDetalleAuditado,
            //     tipo_id_tercero: row?.tipo_id_tercero,
            //     tercero_id: row?.tercero_id,
            //     // validaTipoDocTmp: validaTipoDocTmp
            // }
            // let existeBodega = await this.srvc.post('isExistenciaBodega', parametros, 'bodegas')
            // this.srvc.comunicacionesService.hideLoader()
            // if(this._snackBar.valError(existeBodega)) return []
            
            // this.srvc.comunicacionesService.showLoader()
            // let obj = {
            //     observacion: 'Pedido #'+row.pedido,
            //     tipo_id_tercero: row?.tipo_id_tercero,
            //     tercero_id: row?.tercero_id,
            //     documento_compra: row.pedido,
            //     fecha_doc_compra: '',
            //     usuario_id: 0,
            //     // validaTipoDocTmp: validaTipoDocTmp,
            //     bodega_documento_id: bodega_documento_id
            // }
            // this.docTemporalId = await this.srvc.post('newDocTemporalAlba', obj, 'bodegas')
            // this.srvc.comunicacionesService.hideLoader()
            // if(this._snackBar.valError(this.docTemporalId)) return []


            // resultDetalleAuditado.forEach(async element => {
            //     this.srvc.comunicacionesService.showLoader()
            //     let totalIva = ((element.total_costo)*parseFloat(element.porcentaje_gravamen)/100)

            //     let obj = {
            //         doc_tmp_id: this.docTemporalId.payload.doc_tmp_id,
            //         // doc_tmp_id: '135131',
            //         observacion: 'Pedido #'+row.pedido,
            //         tipo_id_tercero: row?.tipo_id_tercero,
            //         tercero_id: row?.tercero_id,
            //         documento_compra: row.pedido,
            //         fecha_doc_compra: '',
            //         // validaTipoDocTmp: validaTipoDocTmp,
            //         bodega_documento_id: bodega_documento_id,
            //         codigo_producto: element.codigo_producto,
            //         porcentaje_gravamen: element.porcentaje_gravamen,
            //         total_costo: element.total_costo + totalIva,
            //         fecha_vencimiento: element.fecha_vencimiento,
            //         lote: element.lote,
            //         localizacion: 1,
            //         total_costo_ped: element.valor_unitario,
            //         valor_unitario: element.valor_unitario,
            //         cantidad: parseInt(element.cantidad_recibida),
            //         usuario_id: 0,
            //         item_id_compras: null
            //     }

            //     let result = await this.srvc.post('addItemDocTemporalGlobal', obj, 'bodegas');
            //     this.srvc.comunicacionesService.hideLoader()
            //     if(this._snackBar.valError(result)) return []
            // });
            
        } else {
            sinc = await this.srvc.post('sincronizarDocumentoDespacho', {numero: row.numero, prefijo: row.prefijo, numeroPedido: row.pedido, tipoPedido: row.tipo_pedido});
        }
        this.srvc.comunicacionesService.hideLoader();
        // console.log('reporte.payload', sinc);
        if(this._snackBar.valError(sinc)) return;
        this._snackBar.open(sinc.payload)
    }

    async detalleDocumentoAuditado(obj){
        this.srvc.comunicacionesService.showLoader()
        let response = await this.srvc.get('detalleDocumentoAuditado', obj, 'bodegas')
        this.srvc.comunicacionesService.hideLoader()
        if(this._snackBar.valError(response)) return;
        return this.detalleAuditado = response.payload
    }

}
