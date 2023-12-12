import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import { global } from '../../../../helpers_g/global';
import Form from '../../../../helpers_g/form';
import { Location } from '@angular/common';
import Fecha from '../../../../helpers_g/fecha';
import Tabla from '../../../../helpers_g/tabla';
import Texto from '../../../../helpers_g/texto';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { SeparacionProductosService } from '../../../../services/pedidos/separacion-productos/separacion-productos.service';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { SelcccionarLoteComponent } from './selcccionar-lote/selcccionar-lote.component';


@Component({
  selector: 'app-separar-pedidos',
  templateUrl: './separar-pedidos.component.html',
  styleUrls: ['./separar-pedidos.component.scss']
})
export class SepararPedidosComponent implements OnInit {
    readonly CLE = 1;
    readonly FSA = 2;
    pedido:any;
    temporal:any;
    tipo:number;
    columnas:any = {...this.tabla.columnas};

    constructor(
        private service: SeparacionProductosService,
        private route: ActivatedRoute,
        public dialog: NgDialogAnimationService,
        public form: Form,
        public fecha: Fecha,
        public tabla: Tabla,
        public texto: Texto,
        private location: Location,
        private _snackBar: SnackBarService,) { }

    ngOnInit(): void {
        this.route.data.subscribe((data) => {
            console.log('data *******************', data)
            this.tipo = data.tipo;
        });
        // const state:any = this.location.getState();
        // console.log('state *******************', state)
        // if(state.pedido)
        //     this.pedido = state.pedido;

        this.pedido = {
            "empresa_destino": "EC",
            "centro_destino": "EC",
            "bodega_destino": "EC",
            "documento_temporal_id": 134447,
            "numero_pedido": 273650,
            "tipo_id_cliente": "NIT",
            "identificacion_cliente": "805027743",
            "nombre_cliente": "DUMIAN MEDICAL S.A.S",
            "direccion_cliente": "CR 36 A 6 42 TEMPLETE",
            "tipo_id_sede": "NIT",
            "identificacion_sede": "805027743",
            "nombre_sede": "DUMIAN MEDICAL S.A.S",
            "direccion_sede": "CR 36 A 6 42 TEMPLETE",
            "telefono_cliente": "5141810",
            "tipo_id_vendedor": "CC ",
            "idetificacion_vendedor": "67039648",
            "nombre_vendedor": "CAICEDO CASTAÑO TATIANA",
            "estado": "1",
            "num_productos": "2",
            "descripcion_estado": "Activo",
            "estado_actual_pedido": "1",
            "descripcion_estado_actual_pedido": "Asignado",
            "estado_separacion": "0",
            "descripcion_estado_separacion": "Separacion en Proceso",
            "fecha_registro": "2023-12-06T16:10:03.900Z",
            "responsable_id": 206,
            "responsable_pedido": "MAURICIO BARRIOS",
            "fecha_asignacion_pedido": "2023-12-06T16:11:03.360Z",
            "fecha_separacion_pedido": "2023-12-06T16:11:29.934Z",
            "observacion": "Cotizacion Dusoft nuevo :)",
            "es_pedido_origen": null,
            "es_pedido_destino": null,
            "es_pedido_final": null,
            "lista_productos": [
                {
                    "estado": "1",
                    "numero_pedido": 273650,
                    "codigo_producto": "2M001M001610032",
                    "descripcion_producto": "SONDA NELATON # 6  CX100 GCMEDICAS 1 UNIDAD | . X 1. MADHOS S A S",
                    "cantidad_cajas_necesarias": "5",
                    "cantidad_solicitada": 5,
                    "cantidad": 5,
                    "cantidad_despachada_real": 0,
                    "cantidad_pendiente_real": 5,
                    "cantidad_temporalmente_separada": 3,
                    "cantidad_despachada": 3,
                    "cantidad_pendiente": 2,
                    "valor_unitario": "402.50",
                    "valor_venta": 402.5,
                    "valor_unitario_format": "$402.50",
                    "porcentaje_iva": "0.000",
                    "iva": "0.000",
                    "valor_unitario_con_iva": "402.5000000000000000000000",
                    "valor_total_sin_iva_format": "$2,012.50",
                    "valor_total_sin_iva": "2012.50",
                    "valor_total_con_iva": "$2,012.50",
                    "valor_iva": "0.0000000000000000000000",
                    "justificacion": "",
                    "justificacion_auditor": "",
                    "lote": "20200315",
                    "fecha_vencimiento": "28-02-2025",
                    "item_id": 7019531,
                    "alias_bodega": "COS",
                    "tipo_estado_auditoria": "2",
                    "cantidad_ingresada": 3,
                    "auditado": "0",
                    "codigo_barras": "0",
                    "subtotal": "2012.50",
                    "total": "2012.5000000000000000000000",
                    "existencia_actual": 45,
                    "existencia_bodega": "45.00",
                    "bloqueado": "1",
                    "codigo_cum": "NO APLICA",
                    "descripcion_autorizacion": null,
                    "observacion_justificacion_separador": null,
                    "observacion_justificacion_auditor": null,
                    "torre": "",
                    "sw_requiereautorizacion_despachospedidos": "0",
                    "bodega_destino": "EC",
                    "empresa_origen_producto": "EC",
                    "centro_utilidad_origen_producto": "EC",
                    "descripcion_bodega": "COSMITET BOD CALI"
                },
                {
                    "estado": "1",
                    "numero_pedido": 273650,
                    "codigo_producto": "2M001M001613230",
                    "descripcion_producto": "TAPABOCAS REUSABLE ANTI FLUIDO 1 UNIDAD | BOLSA X 1. MADHOS S A S",
                    "cantidad_cajas_necesarias": "10",
                    "cantidad_solicitada": 10,
                    "cantidad": 10,
                    "cantidad_despachada_real": 0,
                    "cantidad_pendiente_real": 10,
                    "cantidad_temporalmente_separada": 0,
                    "cantidad_despachada": 0,
                    "cantidad_pendiente": 10,
                    "valor_unitario": "3904.25",
                    "valor_venta": 3904.25,
                    "valor_unitario_format": "$3,904.25",
                    "porcentaje_iva": "0.000",
                    "iva": "0.000",
                    "valor_unitario_con_iva": "3904.2500000000000000000000",
                    "valor_total_sin_iva_format": "$39,042.50",
                    "valor_total_sin_iva": "39042.50",
                    "valor_total_con_iva": "$39,042.50",
                    "valor_iva": "0.0000000000000000000000",
                    "justificacion": "",
                    "justificacion_auditor": "",
                    "lote": "",
                    "fecha_vencimiento": null,
                    "item_id": null,
                    "alias_bodega": "COS",
                    "tipo_estado_auditoria": null,
                    "cantidad_ingresada": null,
                    "auditado": "0",
                    "codigo_barras": "0",
                    "subtotal": "39042.50",
                    "total": "39042.5000000000000000000000",
                    "existencia_actual": null,
                    "existencia_bodega": null,
                    "bloqueado": "1",
                    "codigo_cum": "NO APLICA",
                    "descripcion_autorizacion": null,
                    "observacion_justificacion_separador": null,
                    "observacion_justificacion_auditor": null,
                    "torre": "",
                    "sw_requiereautorizacion_despachospedidos": "0",
                    "bodega_destino": "EC",
                    "empresa_origen_producto": "EC",
                    "centro_utilidad_origen_producto": "EC",
                    "descripcion_bodega": "COSMITET BOD CALI"
                }
            ]
        };
        this.inicializarTabla();
        this.traerDocumentoTemporal();
    }

    inicializarTabla() {
        let width = 90;
        let columnas:any = [
            {name: 'Codigo', prop: 'codigo_producto', width},
            {name: 'Descripción', prop: 'descripcion_producto', width: 300},
            {name: 'Cantidad Solicitada', prop: 'cantidad_solicitada', width: 150},
            {name: 'Cantidad pendiente', prop: 'cantidad_pendiente', width: 150},
            {name: 'Justificacion', prop: '', width: 150},
            {name: 'Opciones', prop: '', width: 150},
        ];
        this.columnas.cols = columnas;
    }

    async traerDocumentoTemporal(){
        let response:any = await this.service.get(this.tipo == this.CLE ? 'consultarDocumentoTemporalClientes' : 'consultarDocumentoTemporalFarmacias' , {numeroPedido: this.pedido.numero_pedido});
        if(this._snackBar.valError(response)) return;
        if(response.payload)
            this.temporal = response.payload;
    }


    /**
      * Descripcion: Abre el modal con el cual se va a hacer la asignaicón
      * @returns {void}
    */
    async abrirModalSeparar(producto){
        this.service.comunicacionesService.showLoader();
        let disponibilidad = await this.service.get('consultarDisponibilidadProducto', {numeroPedido: this.pedido.numero_pedido ,codigoProducto: producto.codigo_producto , identificador: this.tipo == this.CLE ? 'CL' : 'FM'})
        disponibilidad = disponibilidad.payload;
        if(!disponibilidad?.existenciasProductos?.length){
            this._snackBar.open('No hay lotes disponibles');
            this.service.comunicacionesService.hideLoader();
        } else {
            if(this.temporal && this.temporal?.lista_productos?.length)
                disponibilidad.existenciasProductos = this.marcarSeparados(disponibilidad.existenciasProductos);

            this.service.comunicacionesService.hideLoader();
            if(this._snackBar.valError(disponibilidad)) return;
            let dialogRef =  this.dialog.open(SelcccionarLoteComponent, {
                data: {
                    producto,
                    disponibilidad: disponibilidad,
                    temporal: this.temporal
                },
                height: 'auto',
                width: '60%',
                panelClass:'icon-outside',
                animation: { to: 'bottom' }
            });
            dialogRef.afterClosed().subscribe(async result => {
                if(result == true)
                    await this.traerDocumentoTemporal();
            })
        }

    }

    marcarSeparados(lotes) {
        let productos = this.temporal?.lista_productos;
        if(productos?.length){
            lotes = lotes.map(lote => {
                let _prod = productos.find(item => lote.codigo_producto == item.codigo_producto && lote.lote == item.lote && lote.fecha_vencimiento == item.fecha_vencimiento)
                if(_prod) lote.separado = true;
                return lote;
            })
        }
        return lotes;
    };


    // marcarSeparados(){
    //     //Hay temporal disponible
    //     if (this.temporal) {

    //         //Se separaron todos los lotes
    //         // if (!producto && pedido.getTemporalId() !== 0) {
    //         //     AlertService.mostrarVentanaAlerta("Separación", "No hay mas productos por separar, favor revisar el detalle del temporal");
    //         //     return;
    //         // }
    //         for (var i in lotes) {
    //             var lote = lotes[i];

    //             for (var ii in pedido.getProductos()) {
    //                 var _producto = pedido.getProductos()[ii];
    //                 var _lote = _producto.getLotesSeleccionados()[0];
    //                 if (_lote.getCodigo() === lote.getCodigo() && _lote.getFechaVencimiento() === lote.getFechaVencimiento()
    //                         && _producto.getCodigoProducto() === producto.getCodigoProducto()) {
    //                     lote.setSeparado(true);
    //                     break;
    //                 }

    //             }
    //         }
    //     }
    // }
}
