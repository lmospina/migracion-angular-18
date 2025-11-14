import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { Location } from '@angular/common';
import Texto from '../../../../helpers_g/texto';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { FacturacionDespachosService } from '../../../../services/FacturacionDespachos/facturacion-despachos/facturacion-despachos.service';
import { DialogConfirmarComponent } from '../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
import { DialogFacturaComponent } from '../dialog-factura/dialog-factura.component';


@Component({
  selector: 'app-facturar-consumo',
  templateUrl: './facturar-consumo.component.html',
  styleUrls: ['./facturar-consumo.component.scss']
})
export class FacturarConsumoComponent implements OnInit {

    detalleTemporal:Array<any> = [];
    documentos:Array<any> = [];
    documento:any = {};
    totales:any = {
        valorSubTotal: 0,
        valorIva: 0,
        valorRetFte: 0,
        valorRetIca: 0,
        valorRetIva: 0,
        valorTotal: 0,
    };
    productos:Array<any> = [];
    cliente:any = null;
    clientes:Array<any> = [];
    observaciones:string = ''

    tipoPagoFactura:any = {};
    tiposPago:Array<any> = this.texto.tiposPago;
    idFacturaXConsumo:string = '';
    fechaCorte:string = '';
    loadingProductos:boolean = false;
    colProductos:any = {...this.tabla.columnas};
    colDetalleTemporal:any = {...this.tabla.columnas};
    loadingDetalleTemporal:boolean = false;
    page = {limit: this.tabla.limit, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}

    constructor(
        private srvc: FacturacionDespachosService,
        public dialog: NgDialogAnimationService,
        public tabla: Tabla,
        public form: Form,
        public texto: Texto,
        private router: Router,
        private location: Location,
        private _snackBar: SnackBarService
    ) { }

    ngOnInit(): void {
        const state:any = this.location.getState();
        //-------------------------------------------FALTA----------------------------------------------------------
        //-------------------------------------------FALTA----------------------------------------------------------
        //Definir como se va a obtemer el temporal actual
        //Que muestre el numero del temporal en la vista, que mustre el numero del temporal en los productos, obtener el información del temporal
        //-------------------------------------------FALTA----------------------------------------------------------
        //-------------------------------------------FALTA----------------------------------------------------------
        this.inicializarTablaProductos();
        this.inicializarTablaDetalleTemportal();
        this.tabla.resizeTable(200);
        if(state.id_factura_xconsumo){
            this.idFacturaXConsumo = state.id_factura_xconsumo;
            this.clientes = [{
                tipo_id_tercero: state.tipo_id_tercero,
                tercero_id: state.tercero_id,
                telefono: state.telefono,
                direccion: state.direccion,
                nombre_tercero: state.nombre_tercero,
                descripcion: state.nombre_tercero,
                contrato_cliente_id: state.contrato_cliente_id,
            }];
            this.fechaCorte = state.fecha_corte;
            this.observaciones = state.observaciones;
            this.cliente = this.clientes[0];
            this.consultarDetalleTemporalFacturaConsumo();
            this.listarDocumentosPorFacturar();

        }
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTablaProductos() {
        // let width = 150;
        let columns:any = [
            {name: 'Producto', prop: 'codigo_producto', width: 40},
            {name: 'Descripcion', width: 270, prop: 'descripcion'},
            {name: 'Cant a despachar', prop: 'cantidad_despachada', width: 30},
            {name: 'Cant.Facturada', prop: 'cantidad_tmp_despachada', width: 30},
            {name: 'Cant x Facturar', prop: 'cantidad_pendiente_por_facturar', width: 30},
            {name: 'Lote', prop: 'lote', width: 30},
            {name: 'Fecha vto', prop: 'fecha_vencimiento', width: 30},
            {name: 'Cantidad', width: 40},
            {name: 'Opc', width: 10}
        ];
        this.colProductos.cols = columns;
    }

    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTablaDetalleTemportal() {
        // let width = 150;
        let columns:any = [
            {name: '#Desapcho', width: 20, val: (data) => `${data.prefijo}-${data.factura_fiscal}`},
            {name: 'Codigo', prop: 'codigo_producto', width: 40},
            {name: 'Descripcion', width: 270, prop: 'descripcion'},
            {name: 'Cant a despachar', prop: 'cantidad_despachada', width: 30},
            {name: 'Lote', prop: 'lote', width: 30},
            {name: 'Fecha vto', prop: 'fecha_vencimiento', width: 30},
            {name: 'Valor unitario', prop: 'valor_unitario', width: 30},
            {name: 'Iva', prop: 'valor_total_iva', width: 30},
            {name: 'Subtotal', prop: 'valor_sub_total', width: 30},
            {name: 'Opc', width: 10}
        ];
        this.colDetalleTemporal.cols = columns;
    }


    async guardarTemporalFacturaConsumo(row){
        console.log('this.cliente ::::::', this.cliente);
        if(!this.tipoPagoFactura?.id || !this.observaciones)
            this._snackBar.open('El tipo de pago y las observaciones son necesarias', 'w');
        else if(!this.validaciones(row)){
            let response = await this.srvc.post('generarTemporalFacturaConsumo', {
                tipoIdTercero: this.cliente.tipo_id_tercero,
                terceroId: this.cliente.tercero_id,
                documentoId:'1',
                observaciones: this.observaciones,
                fechaCorte: this.fechaCorte,
                estado: 1,
                tipoPago: this.tipoPagoFactura?.id,
                documentos: {
                    pedido:row.pedido_cliente_id,
                    empresa: row.empresa_id,
                    prefijo: row.prefijo,
                    numero: row.numero
                },
                documentoDetalle: row,
                idFacturaXConsumo: this.idFacturaXConsumo
            });
            if(this._snackBar.valError(response)) return;
            this._snackBar.open('Se he agregado conrrectamente el producto del temporal');
            console.log('response ::::::::::::::::::::::::::::::', response);
            this.idFacturaXConsumo = response.payload;
            await this.actualizar();
        }
    }

    validaciones(row){
        return row.cantidad_despachada == 0 || row.cant > row.cantidad_despachada || row.cant == 0 || row.cantidad_despachada == row.cantidad_tmp_despachada;
    }


    async eliminarTemporalCliente(){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: `Eliminar temporal`, mensaje: `Confirma que desea eliminiar el temporal ${this.idFacturaXConsumo || this.detalleTemporal[0].id_factura_xconsumo} y los productos dentro de este?`}, height: 'auto', width: '40%',});
        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                let response = await this.srvc.post('eliminarTotalTemporalFacturaConsumo', {idFacturaXConsumo: this.idFacturaXConsumo || this.detalleTemporal[0].id_factura_xconsumo, tipoIdTercero: this.cliente.tipo_id_tercero, terceroId: this.cliente.tercero_id});
                if(this._snackBar.valError(response)) return;
                this.idFacturaXConsumo = null;
                this.cliente = null;
                this.observaciones = '';
                this._snackBar.open('Se he eliminado correctamente el producto del temporal');
                await this.actualizar();
            }
        })
    }

    async eliminarProductoTemporalFacturaConsumo(row){
        console.log('row ::::::::::::::::::', row);
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: `Eliminar producto`, mensaje: `Confirma que desea eliminiar el producto ${row.codigo_producto} [${row.fecha_vencimiento}-${row.lote}] del temporal?`}, height: 'auto', width: '40%',});
        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                let response = await this.srvc.post('eliminarProductoTemporalFacturaConsumo', {idFacturaXConsumo: row.id_factura_xconsumo, id: row.id, codigoProducto: row.codigo_producto, fechaVen: row.fecha_vencimiento, lote: row.lote});
                if(this._snackBar.valError(response)) return;
                this._snackBar.open('Se he eliminado correctamente el producto del temporal');
                await this.actualizar();
            }
        })
    }


    async generarFacturaXConsumo(){
        if(!this.detalleTemporal || !this.cliente)
            this._snackBar.open('El temporal debe tener productos');
        else {
            await this.consultarDetalleTemporalFacturaConsumo();
            if(this.detalleTemporal.length){
                const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                    data: {title: `Generar factura consumo`, mensaje: `Confirma que desea realizar la factura consumo por valor total de ${this.texto.price(this.totales.valorTotal)}?`}, height: 'auto', width: '40%',});
                dialogRef.afterClosed().subscribe(async result => {
                    if(result === true){
                        this.srvc.csSrvc.showLoader();
                        let response = await this.srvc.post('generarFacturaXConsumo', {tipoIdTercero: this.cliente.tipo_id_tercero, terceroId: this.cliente.tercero_id, idFacturaXConsumo: this.idFacturaXConsumo || this.detalleTemporal[0].id_factura_xconsumo});
                        this.srvc.csSrvc.hideLoader();
                        if(this._snackBar.valError(response)) return;
                        this._snackBar.open('Se ha generado correctamente la factura');
                        const dialogRef = this.dialog.open(DialogFacturaComponent, {data: {...response.payload}, height: 'auto', width: '40%',});
                        dialogRef.afterClosed().subscribe(async result => {
                            this.volver();
                        })

                    }
                })
            }
        }

    }

    async obtenerClientes(terminoBusqueda){
        console.log('terminoBusqueda ::::::::::::::::::', terminoBusqueda);
        let response = await this.srvc.get('listarClientes', {terminoBusqueda, pagina: 1, tipo: 'Todos'});
        if(this._snackBar.valError(response)) return [];
        return response.payload;
    }

    async listarDocumentosPorFacturar(){
        this.documento = {};
        this.documentos = [];
        this.productos = [];
        this.detalleTemporal = [];
        console.log('this.documentos ::::::::::::::::::', this.documentos);
        let response = await this.srvc.get('listarDocumentosPorFacturar', {tipoTerceroId: this.cliente.tipo_id_tercero, terceroId: this.cliente.tercero_id});
        if(this._snackBar.valError(response)) this.documentos = [];
        this.documentos = response.payload;

    }
    // async consultarCabeceraTemporalFacturaConsumo(){
    //     let response = await this.srvc.get('consultarCabeceraTemporalFacturaConsumo', {tipoIdTercero: this.cliente?.tipo_id_tercero, terceroId: this.cliente?.tercero_id});
    //     if(this._snackBar.valError(response)) return;
    //     if(response.payload){
    //         this.idFacturaXConsumo = response.payload.id_factura_xconsumo;
    //         this.observaciones = response.payload.observaciones;
    //         this._snackBar.open('Temporal encontrado y cargado correctamente');
    //     }
    // }

    async consultarDetalleTemporalFacturaConsumo(){
        this.detalleTemporal = [];
        this.loadingDetalleTemporal = true;
        let response = await this.srvc.get('consultarDetalleTemporalFacturaConsumo', {tipoIdTercero: this.cliente?.tipo_id_tercero, terceroId: this.cliente?.tercero_id, idFacturaXConsumo: this.idFacturaXConsumo});
        this.loadingDetalleTemporal = false;
        if(this._snackBar.valError(response)) this.detalleTemporal = [];
        if(response.payload.length){
            this.detalleTemporal = response.payload;
            this.calcularValoresTemporalConsumo(this.detalleTemporal);
            // this.dialog.open(DialogConfirmarComponent, {
            //     disableClose: true, 
            //     data: {title: 'Temporal Fact. Consumo', mensaje: `El cliente ya tiene un temporal, por favor cotinue con este o eliminelo y cree uno nuevo.`, _quitarBotones: true},
            // });
            // this.idFacturaXConsumo = this.detalleTemporal[0].id_factura_xconsumo;
        }
        // console.log('this.detalleTemporal :::::::::::', this.detalleTemporal);
    }

    async obtenerDetallePorFacturar(){
        this.productos = [];
        this.loadingProductos = true;
        let response = await this.srvc.get('obtenerDetallePorFacturar', {empresaDocumento: this.documento.empresa_id, prefijo: this.documento.prefijo, numero: this.documento.numero});
        this.loadingProductos = false;
        if(this._snackBar.valError(response)) this.productos = [];
        this.productos = response.payload;
    }

    async actualizar(){
        await this.consultarDetalleTemporalFacturaConsumo();
        if(this.documento?.prefijo)
            await this.obtenerDetallePorFacturar();
    }

    volver(){
        this.router.navigate(['/FacturacionDespachos/Despacho']);
    }

    calcularValoresTemporalConsumo(detalle: Array<any>) {
        this.totales = {
            valorSubTotal: 0,
            valorIva: 0,
            valorRetFte: 0,
            valorRetIca: 0,
            valorRetIva: 0,
            valorTotal: 0,
        }

        detalle.forEach(row => {
            const cantidadDespachada = parseFloat(row.cantidad_despachada);
            const valorUnitario = parseFloat(row.valor_unitario);
            const porcentajeIva = parseFloat(row.porc_iva);
            this.totales.valorSubTotal += cantidadDespachada * valorUnitario;
            this.totales.valorIva += (valorUnitario * porcentajeIva) / 100;
            this.totales.valorTotal += cantidadDespachada * (valorUnitario + (valorUnitario * porcentajeIva) / 100);
        });
    }

    asignar(model: string, event: any) {
        if(model === 'cliente')
            this.idFacturaXConsumo = null;
        this[model] = event;
    }

}
