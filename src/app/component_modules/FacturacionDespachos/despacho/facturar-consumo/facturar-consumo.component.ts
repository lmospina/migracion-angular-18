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

@Component({
  selector: 'app-facturar-consumo',
  templateUrl: './facturar-consumo.component.html',
  styleUrls: ['./facturar-consumo.component.scss']
})
export class FacturarConsumoComponent implements OnInit {

    detalleTemporal:Array<any> = [];
    documentos:Array<any> = [];
    documento:any = {};
    productos:Array<any> = [];
    cliente:any = {};
    clientes:Array<any> = [];
    observaciones:string = ''
    tipoPagoFactura:string = '';
    idFacturaXConsumo:string = '';
    fechaFactura:string = '';
    colProductos:any = {...this.tabla.columnas};
    colDetalleTemporal:any = {...this.tabla.columnas};
    loading:boolean = false;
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
        this.inicializarTablaProductos();
        this.inicializarTablaDetalleTemportal();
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
        if(!this.tipoPagoFactura || !this.observaciones)
            this._snackBar.open('El tipo de pago y las observaciones son necesarias', 'w');
        else if(!this.validaciones(row)){
            let response = await this.srvc.post('listarClientesGeneral', {
                tipoIdTercero: this.cliente.tipo_id_tercero,
                terceroId: this.cliente.id,
                documentoId:'1',
                observacion: this.observaciones,
                fechaCorte: this.fechaFactura,
                estado: 1,
                tipoPago: this.tipoPagoFactura,
                documentos: {
                    pedido:row.pedido_cliente_id,
                    empresa: row.empresa_id,
                    prefijo: row.prefijo,
                    numero: row.numero
                },
                documentoDetalle: row,
                idFacturaXconsumo: this.idFacturaXConsumo
            });
        }
    }

    validaciones(row){
        return row.cantidad_despachada == 0 || row.cant > row.cantidad_despachada || row.cant == 0 || row.cantidad_despachada == row.cantidad_tmp_despachada;
    }

    async eliminarTotalTemporalFacturaConsumo(row){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: `Eliminar producto`, mensaje: `Confirma que realizara eliminiar el producto del temporal?`}, height: 'auto', width: '40%',});
        dialogRef.afterClosed().subscribe(async result => {
            let response = await this.srvc.post('obtenerDetallePorFacturar', {empresaDocumento: this.documento.empresa_id, prefijo: this.documento.prefijo, numero: this.documento.numero});
            if(this._snackBar.valError(response)) this.productos = [];
            this.productos = response.payload;
            console.log('this.detalle :::::::::::', this.productos);
        })

    }

    async obtenerClientes(terminoBusqueda){
        console.log('terminoBusqueda ::::::::::::::::::', terminoBusqueda);
        let response = await this.srvc.get('listarClientesGeneral', {terminoBusqueda});
        if(this._snackBar.valError(response)) return [];
        return response.payload;
    }

    async listarDocumentosPorFacturar(){
        this.idFacturaXConsumo = '';
        this.documento = {};
        this.documentos = [];
        this.productos = [];
        this.detalleTemporal = [];
        console.log('this.documentos ::::::::::::::::::', this.documentos);
        let response = await this.srvc.get('listarDocumentosPorFacturar', {tipoTerceroId: this.cliente.tipo_id_tercero, terceroId: this.cliente.tercero_id});
        if(this._snackBar.valError(response)) this.documentos = [];
        this.documentos = response.payload;

    }

    async consultarDetalleTemporalFacturaConsumo(){
        this.detalleTemporal = [];
        let response = await this.srvc.get('consultarDetalleTemporalFacturaConsumo', {tipoIdTercero: this.cliente.tipo_id_tercero, terceroId: this.cliente.tercero_id});
        if(this._snackBar.valError(response)) this.detalleTemporal = [];
        if(response.payload.length){
            this.detalleTemporal = response.payload;
            this.idFacturaXConsumo = this.detalleTemporal[0].id_factura_xconsumo;
        }
        console.log('this.detalleTemporal :::::::::::', this.detalleTemporal);
    }

    async obtenerDetallePorFacturar(){
        this.productos = [];
        let response = await this.srvc.get('obtenerDetallePorFacturar', {empresaDocumento: this.documento.empresa_id, prefijo: this.documento.prefijo, numero: this.documento.numero});
        if(this._snackBar.valError(response)) this.productos = [];
        this.productos = response.payload;
        console.log('this.detalle :::::::::::', this.productos);
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

}
