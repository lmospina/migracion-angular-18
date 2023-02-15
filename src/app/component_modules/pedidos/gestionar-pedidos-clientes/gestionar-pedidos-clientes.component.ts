import { Component, OnInit, Inject } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import { global } from '../../../helpers_g/global';
import Form from '../../../helpers_g/form';
import Fecha from '../../../helpers_g/fecha';
import Tabla from '../../../helpers_g/tabla';
import Texto from '../../../helpers_g/texto';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { GestionarPedidosClientesService } from '../../../services/pedidos/gestionar-pedidos-clientes/gestionar-pedidos-clientes.service';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { ListarProductosClientesComponent } from './listar-productos-clientes/listar-productos-clientes.component';

@Component({
    selector: 'app-gestionar-pedidos-clientes',
    templateUrl: './gestionar-pedidos-clientes.component.html',
    styleUrls: ['./gestionar-pedidos-clientes.component.scss']
})

export class GestionarPedidosClientesComponent implements OnInit {


    pedido: any = {
        tipo: undefined,
        vendedorSelecionado: {},
        clienteSeleccionado: {},
        sedeSeleccionada: {},
        tipoProductoId: '',
        observacion: 'Cotizacion Dusoft nuevo :)',
        fechaCreacion: this.fecha.dateFrmt1(this.fecha.getFechaIncial()),
    }

    clientes: any[] = [];
    sedes: any[] = [];
    vendedores: any = [];
    laboratorios: any = [];
    detalle: any = [];
    config  = {ctrl: this};
    bloquear : boolean = false;
    cartera: boolean = false;
    visualizacion: boolean = false;

    bods:any = this.tabla.bods;
    misColumnas:any = this.tabla.columnas;
    numeroCotizacion:any;

    constructor(
        private route: ActivatedRoute,
        public form: Form,
        public fecha: Fecha,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
        private service: GestionarPedidosClientesService,
        private _snackBar: SnackBarService
    ) { }

    ngOnInit(): void {
        this.route.data.subscribe((data) => {
            this.pedido.tipo = data.tipo;
        });
        this.listarVendedores();
        this.listarLaboratorios();
        this.inicializarTabla();
        this.tabla.resizeTable(600);
        this.asignar('clienteSeleccionado', null , 'pedido')
    }

    inicializarTabla() {
        let width = 90;
        let columns:any = [
            {name: 'Codigo', prop: 'codigo_producto', width},
            {name: 'Descripción', prop: 'descripcion_producto', width: 250},
            {name: 'Bodega', width: 20},
            {name: 'Cantidad', width},
            {name: 'I.V.A', width: 50, val: (row) => `${parseInt(row.iva)} %`},
            {name: 'Vlr. Unit', width},
            {name: 'Subtotal', prop: 'subtotal', type: 'currency', width},
            {name: 'Total', prop: 'total', type: 'currency', width},
            {name: 'Opciones', width},
        ];
        this.misColumnas.cols = columns;
        console.log('this.columnas.cols', this.misColumnas.cols);
    //}
    }


    //NOTA: no se encontro para que se usa btnSolicitarAutorizacionCartera por lo cual por el momento se usa
    validarCantidadInicialCantidadNueva(cantidadInicial,  cantidadFinal){
        var disabled = false;

        if (this.pedido.numeroPedido > 0) {

            if (cantidadFinal > cantidadInicial)
                disabled = true;


        }
        //$scope.datos_view.btnSolicitarAutorizacionCartera = disabled;

    }


    habilitarEliminacionProducto(){
        return (this.cartera || this.visualizacion || (this.pedido.numeroCotizacion > 0 && this.cartera && this.pedido.aprobadoCartera))
    };

    async obtenerClientes(terminoBusqueda){
        let data = [];
        let response = await this.service.obtenerClientes({terminoBusqueda});
        if(this._snackBar.valError(response)) return [];
        response.payload.forEach((item) => {
            if ((item.tipo_id_tercero != 'AS' && item.tipo_id_tercero != 'CE' && item.tercero_id.length > 6) ||
            (item.tipo_id_tercero === 'AS' && item.tercero_id === '505') ||
            (item.tipo_id_tercero === 'CC' && item.tercero_id === '84') ||
            (item.tipo_id_tercero === 'AS' && item.tercero_id === '258') ||
            (item.tipo_id_tercero === 'NIT' && item.tercero_id === '17') ||
            (item.tipo_id_tercero === 'CC' && item.tercero_id === '1083') ||
            (item.tipo_id_tercero === 'CE' && item.tercero_id === '10365'))
                data.push(item);

        });
        return data;
    }

    async listarVendedores(){
        let response = await this.service.listarVendedores({});
        if(this._snackBar.valError(response)) return [];
        this.vendedores = response.payload;
        this.pedido.vendedorSelecionado = this.vendedores[0];
    }

    async listarLaboratorios(){
        let response = await this.service.listarLaboratorios({});
        if(this._snackBar.valError(response)) return [];
        response.payload.unshift({descripcion: 'Todos', laboratorio_id: ''});
        this.laboratorios = response.payload;
    }

    deshabilitar(item){
        return item.tipo_bloqueo_id != '1' || item.estado_contrato != '1';
    }

    asignar(campo:string, $event, padre = undefined){
        if(campo == 'clienteSeleccionado'){
            $event = {
                "tipo_id_tercero": "CC",
                "tercero_id": "1144192826",
                "direccion": "DG 26 E # 73- 11 MARROQUIN II",
                "telefono": "3218827482",
                "email": "yeison.mancilla.0294@gmail.com",
                "nombre_tercero": "YEISON STIVEN MANCILLA ORDOÑEZ",
                "descripcion": "CC 1144192826 - YEISON STIVEN MANCILLA ORDOÑEZ",
                "tipo_bloqueo_id": "1",
                "bloqueo": "ACTIVO",
                "contrato_cliente_id": 2250,
                "pais": "COLOMBIA",
                "departamento": "VALLE DEL CAUCA",
                "municipio": "CALI",
                "estado_contrato": "1",
                "contrato_vigente": false,
                "sw_tipo_producto": "0",
                "sw_unidad_medida": "0"
            };
        }
        if(padre)
            this[padre][campo] = $event;
        else
            this[campo] = $event;
    }

    openDialog(): void {
        const dialogRef = this.dialog.open(ListarProductosClientesComponent, {
            data: {...this.pedido, laboratorios: this.laboratorios}, width: '100%', maxWidth: '95vw', maxHeight: '90vh', height: '100%',
        });

        dialogRef.afterClosed().subscribe(async result => {
            //se agrega ya que por alguna razon sobreecribe la tabla por lo cual se inicializa de nuevo
            this.inicializarTabla();
            console.log('result ***********************************************', result);
            if(result.numeroCotizacion && !this.pedido.numeroCotizacion){
                this.pedido.numeroCotizacion = result.numeroCotizacion;
                this.pedido.tipoProductoId = result.tipoProductoId;
            }
            if(result.change){
                console.log('result *************************++', this.misColumnas);
                await this.consultarDetalleCotizacion();
            }


        });
    }

    obtenerObjetoModificacion(producto){
        let cliente:any = this.pedido.clienteSeleccionado;
        return {
            codigoProducto: producto.codigo_producto,
            contratoClienteId: cliente.contrato_cliente_id,
            cantidad: producto.cantidad,
            cantidadSolicitada: producto.cantidad_solicitada,
            swUnidadMedida: cliente.sw_unidad_medida,
            tipoPedido: this.pedido.tipo,
            tipoProductoId: this.pedido.tipoProductoId,
            empresa: producto.empresa_origen_producto,
            centro: producto.centro_utilidad_origen_producto,
            bodega: producto.bodega_origen_producto,
            precioProducto: producto.valor_venta_iva,
            valorProducto: producto.precio_venta_iva,
        };
    }

    async modificarProducto(producto){
        let valor = parseFloat(producto.precio_venta_iva) != parseFloat(producto.valor_venta_iva);
        let cantidad = parseInt(producto.cantidad_solicitada) != parseInt(producto.cantidad);
        if(valor || cantidad){

            let obj:any = this.obtenerObjetoModificacion(producto);
            obj.valor = valor;

            let response = await this.service.validarDisponibilidad(obj);
            if(this._snackBar.valError(response)) return;
            if(response.payload){
                const dialogRef = this.dialog.open(ConfirmModificarProductoCLiente, {
                    data: producto, width: '100%', maxWidth: '55vw', maxHeight: '50vh', height: '100%',
                });

                dialogRef.afterClosed().subscribe(async result => {
                    console.log('EPaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', result);
                    if(result)
                        this.modificarDetalleCotizacion(producto);
                });
            }
        }
    }


    async eliminarProducto(producto){
        const dialogRef = this.dialog.open(ConfirmEliminarProductoCLiente, {
            data: producto, width: '100%', maxWidth: '55vw', maxHeight: '32vh', height: '100%',
        });

        dialogRef.afterClosed().subscribe(async result => {
            console.log('EPaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', result);
            if(result)
                await this.eliminarProductoCotizacion(producto);
        });
    }

    async eliminarProductoCotizacion(producto){
        let obj = {
            codigoProducto: producto.codigo_producto,
            numeroCotizacion: this.pedido.numeroCotizacion,
            empresa: producto.empresa_origen_producto,
            centro: producto.centro_utilidad_origen_producto,
            bodega: producto.bodega_origen_producto,
        };
        let result = await this.service.eliminarProductoCotizacion(obj);
        if(this._snackBar.valError(result)) return;
        this._snackBar.open('El producto se ha eliminado correctamente.');
        await this.consultarDetalleCotizacion();
    }


    async modificarDetalleCotizacion(producto){
        let obj:any = this.obtenerObjetoModificacion(producto);
        let valores = this.actualizarValores();
        obj.total = valores.total;
        obj.items = valores.items;
        obj.numeroCotizacion = this.pedido.numeroCotizacion;
        let mod = await this.service.modificarDetalleCotizacion(obj);
        if(this._snackBar.valError(mod)) return;
        this._snackBar.open('El producto se ha modificado correctamente.');
        await this.consultarDetalleCotizacion();

    }


    validacionBuscarProductos(){
        let disabled = false;
        // Validaciones Generales
        if (!this.pedido.clienteSeleccionado?.descripcion)
            disabled = true;
        if (!this.pedido.vendedorSelecionado?.descripcion)
            disabled = true;
        if (this.texto.isEmpty(this.pedido.observacion))
            disabled = true;
        if (this.pedido.clienteSeleccionado?.tercero_id === '805027743' && !this.pedido.sedeSeleccionada.descripcion)
            disabled = true;
        if (this.pedido.clienteSeleccionado?.tercero_id === '830080649' || this.pedido.clienteSeleccionado?.tercero_id === '830023202')
            disabled = true;

        // if ($scope.datos_view.cartera)
        //     disabled = true;
        // Validaciones para la cotizacion
        if (this.numeroCotizacion > 0) {
            // if ($scope.Pedido.get_aprobado_cartera() === '1')
            //     disabled = true;
        }

        // // Solo visualizar
        // if ($scope.datos_view.visualizar)
        //     disabled = true;

        // if($state.is("PedidoCliente")){
        //     disabled = true;
        // }

        //Pedido.get_aprobado_cartera() == 5 || Pedido.getEstadoSolicitud () == 8

        return disabled;
    }


    async consultarDetalleCotizacion(){
        let response = await this.service.consultarDetalleCotizacion({numeroCotizacion: this.pedido.numeroCotizacion});
        if(this._snackBar.valError(response)) return [];

        console.log('response ************************', response);
        this.detalle = response.payload;
    }


    actualizarValores(){
        let obj:any = {cantidad: 0, subtotal: 0, iva: 0, total: 0, items: 0}
        this.detalle.forEach((prod) => {
            obj.cantidad += parseInt(prod.cantidad_solicitada);
            obj.subtotal += parseFloat(prod.subtotal);
            obj.iva += parseFloat(prod.valor_iva);
            obj.total += parseFloat(prod.total);
            obj.items++;
        });
        return obj;
    }





}


@Component({
    selector: 'modificar-producto',
    template: `
            <div class="dft_flex_nowrap dft_justify_center dft_align_center">
                <mat-toolbar>
                    <span style="margin-inline: auto;">Desea modificar el producto?</span>
                </mat-toolbar>
            </div>
            <div mat-dialog-content>
                <h4>Codigo.</h4>\
                <h5> {{ producto.codigo_producto }}</h5>
                <h4>Descripcion.</h4>
                <h5> {{ producto.descripcion_producto }} </h5>
                <h4>Cantidad.</h4>
                <h5> {{ producto.cantidad }} </h5>
                <h4>Cantidad Modificada</h4>\
                <h5> {{ producto.cantidad_solicitada }} </h5>
                <h4>Valor.</h4>
                <h5> {{ producto.precio_venta_iva | currency}} </h5>
                <h4>Cantidad Modificada</h4>\
                <h5> {{ producto.valor_venta_iva | currency}} </h5>

            </div>
            <div mat-dialog-actions style="direction: rtl;">
                <button mat-button class="_bg_primary _color_white dft_mr_right_5" [mat-dialog-close]="true">Si</button>
                <button mat-button class="_bg_primary _color_white dft_mr_right_5" (click)="onNoClick()">No</button>
            </div>`,
})
export class ConfirmModificarProductoCLiente {

    info:any = {};

    constructor(
    public dialogRef: MatDialogRef<ConfirmModificarProductoCLiente>,
    @Inject(MAT_DIALOG_DATA) public producto: any,
    ) { }

    onNoClick(): void {
        this.dialogRef.close();
    }
}



@Component({
    selector: 'elimianar-producto-cotizacion',
    template: `
            <div class="dft_flex_nowrap dft_justify_center dft_align_center">
                <mat-toolbar>
                    <span style="margin-inline: auto;">Desea eliminar el producto?</span>
                </mat-toolbar>
            </div>
            <div mat-dialog-content>
                <h4>Codigo.</h4>\
                <h5> {{ producto.codigo_producto }}</h5>
                <h4>Descripcion.</h4>
                <h5> {{ producto.descripcion_producto }} </h5>
            </div>
            <div mat-dialog-actions style="direction: rtl;">
                <button mat-button class="_bg_primary _color_white dft_mr_right_5" [mat-dialog-close]="true">Si</button>
                <button mat-button class="_bg_primary _color_white dft_mr_right_5" (click)="onNoClick()">No</button>
            </div>`,
})
export class ConfirmEliminarProductoCLiente {

    info:any = {};

    constructor(
    public dialogRef: MatDialogRef<ConfirmEliminarProductoCLiente>,
    @Inject(MAT_DIALOG_DATA) public producto: any,
    ) { }

    onNoClick(): void {
        this.dialogRef.close();
    }
}

