import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import { Location } from '@angular/common';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { AuditarPedidosService } from '../../../../services/pedidos/auditar-pedidos/auditar-pedidos.service';
import { DialogConfirmarComponent } from '../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
import { SeleccionLotesComponent } from './seleccion-lotes/seleccion-lotes.component';
import { environment } from '../../../../../environments/environment';
import { CLIENTES_ESPECIALES_SINCRONIZACION } from '@shared/Constants';

@Component({
  selector: 'app-auditoria-pedido',
  templateUrl: './auditoria-pedido.component.html',
  styleUrls: ['./auditoria-pedido.component.scss']
})
export class AuditoriaPedidoComponent implements OnInit {
    readonly CLE = 1;
    readonly FSA = 2;
    documentos:Array<any> = [];
    justificaciones:Array<any> = [];
    documento:any = null;
    pedido:any = null;
    temporal:any;
    codigoBarras:boolean = false;
    pedidos:Array<any> = [];
    auditatos:Array<any> = [];
    colSeparados:any = {...this.tabla.columnas};
    colAuditados:any = {...this.tabla.columnas};
    filtroBusqueda:string = '';

    docTemporalId: any

    constructor(
        private srvc: AuditarPedidosService,
        public dialog: NgDialogAnimationService,
        private location: Location,
        private router: Router,
        public form: Form,
        private route: ActivatedRoute,
        private _snackBar: SnackBarService,
        public tabla: Tabla
    ) { }

    ngOnInit(): void {


        const state:any = this.location.getState();
        if(state?.pedido){
            this.pedido = state.pedido;
            this.route.data.subscribe((data) => {
                // console.log('data *******************', data)
                this.pedido.tipo = data.tipo;
            });
            this.traerDocumentoTemporal();
            this.obtenerJustificaciones();
            this.consultarProductosAuditados();
            this.inicializarTablaAuditados();
            this.inicializarTablaSeparados();
        }



    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTablaSeparados() {
        // let width = 150;
        let columns:any = [
            {name: 'Código', prop: 'codigo_producto', width: 100},
            {name: 'Nombre Producto', prop: 'descripcion_producto', width: 500},
            {name: 'Fecha V', prop: 'fecha_vencimiento', width: 100},
            {name: 'Lote', prop: 'lote', width: 100},
            {name: 'Pendiente T.', prop: 'cantidad_pendiente', width: 100},
            {name: 'Ingresado', prop: 'cantidad_separada', width: 100},
            {name: 'Solicitado', prop: 'cantidad_solicitada', width: 100},
            {name: 'Opciones', width: 100},
        ];
        this.colSeparados.cols = columns;
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
    inicializarTablaAuditados() {
        // let width = 150;
        let columns:any = [
            {name: 'Codigo', prop: 'codigo_producto' , width: 100},
            {name: 'Nombre Producto', prop: 'descripcion_producto', width: 500},
            {name: 'Cantidad Separada', prop: 'cantidad_ingresada', width: 100},
            {name: 'Existencia Producto', prop: 'existencia_actual', width: 100},
            {name: 'Existencia Lote', prop: 'existencia_bodega', width: 100},
            {name: 'Lote', prop: 'lote', width: 100},
            {name: 'Contenedor', prop: 'tipo_numero_caja', width: 100},
            {name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 100},
            {name: 'Opciones', width: 100},
        ];
        this.colAuditados.cols = columns;
    }

    /**
      * +Descripcion: funcion que es llamada al buscar pedidos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async buscadorProductos(event: any) {
        if (this.form.enterOrNoButton(event.which)) await this.listarProductos();
    }

    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async listarProductos() {
        const listado = await this.srvc.post(this.pedido.tipo == 1 ? 'auditoriaProductosClientes' : 'auditoriaProductosFarmacias', { numeroPedido: this.pedido.numero_pedido, terminoBusqueda: this.filtroBusqueda, filtro: {codigoBarras: this.codigoBarras, descripcionProducto: !this.codigoBarras}});
        if(this._snackBar.valError(listado)) return;
        this.pedidos = listado.payload;
        this.inicializarTablaSeparados();
    }

    /**
      * +Descripcion: obtiene el listado de productos audtitados
      * @returns {void}
    */
     async consultarProductosAuditados() {
        const listado = await this.srvc.get('consultarProductosAuditados', { documentoTemporalId: this.pedido.documento_temporal_id, usuarioSeparador: this.pedido.usuario_id});
        if(this._snackBar.valError(listado)) return;
        this.auditatos = listado.payload;
    }

    async obtenerDocumentosDespacho(){
        let response = await this.srvc.get('consultarDocumentosUsuario',{tipoDocumento: 'E008'});
        if(this._snackBar.valError(response)) return [];
        if(!response.payload.length) { this._snackBar.open('No tiene documentos de despacho asignados'); return;};
        // console.log('this.srvc.emp.empresa_id', this.srvc.emp.empresa_id);
        // console.log('documento ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::', this.srvc.emp);
        if(this.srvc.emp.empresa_id){
            let documento = this.srvc.global.obtenerDocumentosDespacho(response.payload, this.srvc.emp, this.pedido.identificacion_cliente, this.pedido.tipo, {empresaId: this.pedido.empresa_id});
            console.log('documento :::::::::', documento);

            if(documento){
                this.documentos = [{text: 'Seleccione un Documento'}, documento];
                if(this.temporal.bodegas_doc_id){
                    let doc = this.documentos.find(el => this.temporal.bodegas_doc_id == el.bodegas_doc_id)
                    if(doc) this.documento = doc;
                } else{
                    this.documento = this.documentos[0];
                }
            } else this._snackBar.open('Error al obtener el documento de despacho', 'e')
        } else this._snackBar.open('Error al obtener la empresa', 'e')
    }

    async traerDocumentoTemporal(){
        let response:any = await this.srvc.get(this.pedido.tipo == 1 ? 'consultarDocumentoTemporalClientes' : 'consultarDocumentoTemporalFarmacias' , {numeroPedido: this.pedido.numero_pedido});
        if(this._snackBar.valError(response)) return;
        this.temporal = null;
        if(response.payload){
            this.temporal = response.payload;
            await this.obtenerDocumentosDespacho();
        }
    }

    async actualizarTipoDocumentoTemporal(documento){
        if(documento.prefijo){
            this.documento = documento;
            const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: 'Verificar el prefijo del documento', mensaje: 'Esta seguro que desea asignar este prefijo al documento?'} });
            dialogRef.afterClosed().subscribe(async result => {
                if(result === true){
                    // console.log('this.this.temporal ::::::::::::::::::::::::::::::::::::', this.temporal);
                    let response = await this.srvc.post(this.pedido.tipo == 1 ? 'actualizarTipoDocumentoTemporalClientes' : 'actualizarTipoDocumentoTemporalFarmacias', {
                        bodegasDocId: documento.bodegas_doc_id,
                        numeroPedido: this.pedido.numero_pedido,
                        documentoTemporalId: this.temporal.documento_temporal_id,
                        usuarioSeparador: this.temporal.usuario_id
                    })
                    if(this._snackBar.valError(response)) return;
                    this.temporal.bodegas_doc_id = documento.bodegas_doc_id;
                    this._snackBar.open('Documento Temporal Actualizado Correctamente')
                    await this.consultarProductosAuditados();
                }
            })

        }
    }


    async seleccionLotes(producto){
        let dialogRef =  this.dialog.open(SeleccionLotesComponent, {
            data: {
                ...this.pedido,
                producto,
                temporal: this.temporal,
                esCliente: this.CLE == this.pedido.tipo,
                justificaciones: this.justificaciones
            },
            height: 'auto',
            width: '60%',
            maxHeight: '80vh',
            panelClass:'icon-outside',
            animation: { to: 'bottom' },
            disableClose: true
        });
        dialogRef.afterClosed().subscribe(async result => {
            await this.refrescar();
        })
    }

    async obtenerJustificaciones(){
        let justificaciones = await this.srvc.get('obtenerJustificaciones', {})
        if(this._snackBar.valError(justificaciones)) return {};
        this.justificaciones = justificaciones.payload;
    }

    async auditarPedido(producto, auditado){

        if ( !('numero_caja' in producto) || producto.numero_caja == null ||  producto.numero_caja == 0) {
            this._snackBar.open('No se ha selecionado una caja', 'w');
            return;
        }
        
        this.srvc.comunicacionesService.showLoader();
        let auditoria = await this.srvc.post(this.pedido.tipo == 1 ?  'auditarProductoDocumentoTemporalClientes' : 'auditarProductoDocumentoTemporalFarmacias', {
            docTmpId: this.temporal.documento_temporal_id,
            usuarioSeparador: this.temporal.usuario_id,
            numeroPedido: this.pedido.numero_pedido,
            justificacion: {},
            codigoProducto: producto.codigo_producto,
            itemId: producto.item_id,
            auditado: auditado,
            numero_caja: producto.numero_caja,
        })
        this.srvc.comunicacionesService.hideLoader();
        if(this._snackBar.valError(auditoria)) return {};
        this._snackBar.open(auditado ? 'Se ha auditado el producto' : 'El producto ya no se encuentra auditado');
        await this.refrescar();
    }

    async generarDocumentoDespachoClientes(){
        console.log('this.pedido :::::::::::::', this.pedido);
        let bodegasPedidos = JSON.parse(localStorage.getItem('bodegasPedidos'));
        this.srvc.comunicacionesService.showLoader();
        let generarDocumento = await this.srvc.post(this.pedido.tipo == 1 ? 'generarDocumentoDespachoClientes' : 'generarDocumentoDespachoFarmacias', {
            docTmpId: this.temporal.documento_temporal_id,
            usuarioSeparador: this.temporal.usuario_id,
            numeroPedido: this.pedido.numero_pedido,
        });
        this.srvc.comunicacionesService.hideLoader();
        if(this._snackBar.valError(generarDocumento)) return {};
        let base = '../../../../assets/documents_generated/generals/';
        if(generarDocumento.payload.multiple){
            var response_html = generarDocumento.payload.multiple.pdf.replace('.pdf', '.html')            
            window.open(base + response_html, '_blank')
            this._snackBar.open(`Se ha auditado correctamente y se ha creado el pedido final: ${generarDocumento.payload.multiple.pedidoFinal}`);
        } else this._snackBar.open(`Se ha auditado correctamente`);
        var response_html = generarDocumento.payload.namePdf.replace('.pdf', '.html')
        window.open(base + response_html, '_blank');

        if(bodegasPedidos?.length) {
            //,'CC-5515511'
            let config = CLIENTES_ESPECIALES_SINCRONIZACION[`${this.pedido?.tipo_id_cliente}-${this.pedido?.identificacion_cliente}`];
            // if((this.pedido?.tipo_id_cliente == 'CC' && this.pedido?.identificacion_cliente == '5515511') || (this.pedido?.tipo_id_cliente == 'NIT' && this.pedido?.identificacion_cliente == '153') || (this.pedido?.tipo_id_cliente == 'NIT' && this.pedido?.identificacion_cliente == '0000155') || (this.pedido?.tipo_id_cliente == 'CC' && this.pedido?.identificacion_cliente == '84') || (this.pedido?.tipo_id_cliente == 'NIT' && this.pedido?.identificacion_cliente == '151')){
            if(config){
                this.srvc.comunicacionesService.showLoader();
                let obj2 = {
                    prefijo: generarDocumento.payload.prefijo,
                    numero: generarDocumento.payload.numero,    
                    tipo_id_tercero: this.pedido?.tipo_id_cliente,
                    tercero_id: this.pedido?.identificacion_cliente,
                    documento_compra: this.pedido?.numero_pedido,  
                }
                let sincronizacion = await this.srvc.post('integracionDocumentoDespachoAlba', obj2, 'bodegas')
                this.srvc.comunicacionesService.hideLoader()
                if(this._snackBar.valError(sincronizacion)) return []
                this._snackBar.open('Despacho Integrado Correctamente')
                //     let validaTipoDocTmp = ''
                //     let bodega_documento_id: any

                //     if(this.pedido?.identificacion_cliente == '5515511') {
                //         validaTipoDocTmp = '1'
                //         bodega_documento_id = 11513
                //     } else if (this.pedido?.identificacion_cliente == '153'){
                //         validaTipoDocTmp = '2'
                //         bodega_documento_id = 11674 //prod
                //         // bodega_documento_id = 1434 //pruebas
                //     } else if (this.pedido?.identificacion_cliente == '0000155'){
                //         validaTipoDocTmp = '3'
                //         bodega_documento_id = 11684 //prod
                //         // bodega_documento_id = 1434
                //     } else if (this.pedido?.identificacion_cliente == '84'){
                //         validaTipoDocTmp = '4'
                //         bodega_documento_id = 1618 //prod
                //         // bodega_documento_id = 1624 //Pruebas
                //     } else if (this.pedido?.identificacion_cliente == '151'){
                //         validaTipoDocTmp = '5'
                //         bodega_documento_id = 11688 //prod
                //         // bodega_documento_id = 1624 //Pruebas
                //     }
                // //    let sinc = await this.srvc.post('crearTemporalDocumentoDespacho', {numero: this.pedido., prefijo: row.prefijo, numeroPedido: row.pedido, tipoIdTercero: row.tipo_id_tercero, terceroId: row.tercero_id,});
                //     this.srvc.comunicacionesService.showLoader();
                //     let parametros = {
                //         productosLength: this.temporal.lista_productos.length,
                //         productos: this.temporal.lista_productos,
                //         validaTipoDocTmp: validaTipoDocTmp
                //     }
                //     let existeBodega = await this.srvc.post('isExistenciaBodega', parametros, 'bodegas')
                //     this.srvc.comunicacionesService.hideLoader();
                //     if(this._snackBar.valError(existeBodega))  {

                //     } else {
                        

                //         this.srvc.comunicacionesService.showLoader();
                //         let obj = {
                //             observacion: 'Pedido #'+this.pedido.numero_pedido,
                //             tipo_id_tercero: this.pedido?.tipo_id_cliente,
                //             tercero_id: this.pedido?.identificacion_cliente,
                //             documento_compra: this.pedido.numero_pedido,
                //             fecha_doc_compra: '',
                //             usuario_id: 0,
                //             validaTipoDocTmp: validaTipoDocTmp,
                //             // bodega_documento_id: 1434 //2399 // Pruebas
                //             bodega_documento_id: bodega_documento_id
                //         }
                //         this.docTemporalId = await this.srvc.post('newDocTemporalAlba', obj, 'bodegas')
                //         this.srvc.comunicacionesService.hideLoader();
                //         if(this._snackBar.valError(this.docTemporalId)) return []
        
                //         let resultDetalle = await this.srvc.get('consultarDetallePedidoClientes', {numeroPedido: this.pedido.numero_pedido}, 'bodegas')
        
                //         this.temporal.lista_productos.forEach(async element => {
                //             // let totalIva = (parseInt((element.cantidad_ingresada * element.valor_unitario)*parseFloat(element.porcentaje_gravamen)/100))
                //             this.srvc.comunicacionesService.showLoader();
                //             let totalIva = ((element.cantidad_ingresada * element.valor_unitario)*parseFloat(element.porcentaje_gravamen)/100)
                //             let obj = {
                //                 doc_tmp_id: this.docTemporalId.payload.doc_tmp_id,
                //                 observacion: 'Pedido #'+this.pedido.numero_pedido,
                //                 tipo_id_tercero: this.pedido?.tipo_id_cliente,
                //                 tercero_id: this.pedido?.identificacion_cliente,
                //                 documento_compra: this.pedido.numero_pedido,
                //                 fecha_doc_compra: '',
                //                 validaTipoDocTmp: validaTipoDocTmp,
                //                 // bodega_documento_id: 1434, //2399, // pruebas
                //                 bodega_documento_id: bodega_documento_id,
                //                 codigo_producto: element.codigo_producto,
                //                 porcentaje_gravamen: element.porcentaje_gravamen,
                //                 total_costo: (element.cantidad_ingresada * element.valor_unitario) + totalIva,
                //                 fecha_vencimiento: element.fv,
                //                 lote: element.lote,
                //                 localizacion: 1,
                //                 total_costo_ped: element.valor_unitario,
                //                 valor_unitario: element.valor_unitario,
                //                 cantidad: element.cantidad_ingresada,
                //                 usuario_id: 0,
                //                 item_id_compras: element.item_id,

                //             }
                //             let result = await this.srvc.post('addItemDocTemporalGlobal', obj, 'bodegas');
                //             this.srvc.comunicacionesService.hideLoader();
                //             if(this._snackBar.valError(result)) return []
                //         });
                //     }
                
            }

            // console.log('epaaaa :::::::::::::::', this.pedido.numero_pedido, this.srvc.emp.empresa_id, bodegasPedidos[0].empresa_id, `${this.pedido.tipo_id_cliente}-${this.pedido.identificacion_cliente}`, bodegasPedidos[1].empresa_id, ['NIT-830080649'].includes(`${this.pedido.tipo_id_cliente}-${this.pedido.identificacion_cliente}`));

            if((this.pedido.tipo == 1 && ((this.srvc.emp.empresa_id == bodegasPedidos[0].empresa_id && ['NIT-900775143','NIT-900228989','AS-505','CC-1083'].includes(`${this.pedido.tipo_id_cliente}-${this.pedido.identificacion_cliente}`)) || (this.srvc.emp.empresa_id == bodegasPedidos[1].empresa_id && ['NIT-830080649'].includes(`${this.pedido.tipo_id_cliente}-${this.pedido.identificacion_cliente}`))))
                || (this.pedido.tipo != 1 && (this.srvc.emp.empresa_id == bodegasPedidos[1].empresa_id && ['01'].includes(this.pedido.farmacia_id)))){
                if(environment.production){
                    await this.sincronizarDespacho({tipo_pedido: this.pedido.tipo == 1 ? 1 : 2, pedido: this.pedido.numero_pedido, prefijo: generarDocumento.payload.prefijo, numero: generarDocumento.payload.numero});
                } else alert('Deberia Sincronizar');
            }

        }else this._snackBar.open('Error al obtener bodegas pedidos', 'w')
        this.volver()

    }

    async sincronizarDespacho(row){
        this.srvc.comunicacionesService.showLoader()
        let sinc = await this.srvc.post('sincronizarDocumentoDespacho', {numero: row.numero, prefijo: row.prefijo, numeroPedido: row.pedido, tipoPedido: row.tipo_pedido});
        this.srvc.comunicacionesService.hideLoader();
        // console.log('reporte.payload', sinc);
        if(this._snackBar.valError(sinc)) return;
        this._snackBar.open(sinc.payload)
    }

    volver(){
        this.router.navigate(['/pedidos/AuditarPedidos']);
    }

    async refrescar(){
        await this.consultarProductosAuditados();
        await this.listarProductos();
    }

}
