import { Component, OnInit, Inject, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { global } from '../../../../helpers_g/global';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';

import Form from '../../../../helpers_g/form';
import { ListarProductosFarmaciaService } from '../../../../services/pedidos/gestionar-pedidos-farmacias/listar-productos-farmacia/listar-productos-farmacia.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import Tabla from '../../../../helpers_g/tabla';


export interface DialogData {
    cliente: any;
    vendedorSelecionado: any;
    sedeSeleccionada: any;
    laboratorios: any;
    tipo: number;
    tipoProductoId: string;
    numeroCotizacion: number;
    numeroPedido:  number;
    change: boolean;
}


@Component({
  selector: 'app-listar-productos-farmacia',
  templateUrl: './listar-productos-farmacia.component.html',
  styleUrls: ['./listar-productos-farmacia.component.scss']
})
export class ListarProductosFarmaciaComponent implements OnInit, AfterViewInit {

    tiposProducto: Array<any> = [
        {name: 'Todos',class: '_bg_gray', id: '0'},
        {name: 'Normales',class: '_bg_success', id: '1', cod: 'N'},
        {name: 'Alto Costo',class: '_bg_danger', id: '2', cod: 'A'},
        {name: 'Controlados',class: '_bg_warning', id: '3', cod: 'C'},
        {name: 'Insumos',class: '_bg_primary', id: '4', cod: 'I'},
        {name: 'Neveras',class: '_bg_info', id: '5', cod: 'Ne'},
        {name: 'Nevera AC',class: '_bg_ice', id: '6', cod: 'Ge'},
        {name: 'Monopol Estado',class: '_bg_purple', id: '7', cod: 'Ge'},
        {name: 'Nutricional',class: '_bg_info', id: '8', cod: 'Nu'},
        {name: 'Gerencia',class: '_bg_warning', id: '9', cod: 'Ge'},
        {name: 'Unidosis',class: '_bg_brown', id: '10', cod: 'Ge'},
        {name: 'Cosmeticos',class: '_bg_pink', id: '11', cod: 'Ge'},
    ];
    busqueda: number = 0;
    laboratorio: any = {};
    tipoProducto: any =  this.tiposProducto[0];
    terminoBusqueda: string = '';
    loading: boolean = false;
    listaProductos:any[]  = [];
    columnas:any = {...this.tabla.columnas};
    expreg:RegExp =  new RegExp("^[0-9]*$");

    tiposBusqueda:Array<any> = [
        { text: "Descripcion", value: 0, placeholder: "Descripcion" },
        { text: "Codigo", value: 2, placeholder: "Codigo Producto" },
        { text: "Molecula", value: 1, placeholder: "Molecula", divide: true },
        // { text: "Busqueda Avanzada", value: null, placeholder: "" }
    ];

    avanzada =  { text: "Busqueda Avanzada", value: null, placeholder: "" };

    bods:any = this.tabla.bods;

    tipoBusqueda:any = this.tiposBusqueda[0];
    @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;

    constructor(public dialogRef: MatDialogRef<ListarProductosFarmaciaComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public service: ListarProductosFarmaciaService,
        private _snackBar: SnackBarService,
        public form: Form,
        public tabla: Tabla,
        public dialog: MatDialog) {
            dialogRef.disableClose = true;
        }

    ngOnInit(): void {
        console.log('this.data ************************', this.tabla);

        this.inicializarTabla();
        if(!this.tabla.texto.isEmpty(this.data.tipoProductoId,true))
            this.tipoProducto = this.tiposProducto[this.data.tipoProductoId];
        console.log('this.service.emp', this.service.emp);

    }

    ngAfterViewInit(): void {
        const item = this.my_table_.nativeElement;
        new ResizeObserver((entries) => {
            this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
        }).observe(item);
     }


    async buscarProductos(event: any) {
        console.log('buscarProductos *************************', this.data.cliente);
        if (this.form.enterOrNoButton(event.which)) {
            await this.busquedaProductos();
        }
    }

    async busquedaProductos(){
        this.loading = true;
        console.log('this.tipoBusqueda *****************************************', this.tipoBusqueda);

        let response = await this.service.get('listarProductos', {
            pagina: 1,
            empresaDestino: this.data.farmacia.empresa_id,
            centroUtilidadDestino: this.data.centroUtilidad.centro_utilidad_id,
            bodegaDestino: this.data.bodega.bodega_id,
            terminoBusqueda: this.terminoBusqueda,
            tipoProductoId: this.tipoProducto.id,
            tipoBusqueda: this.tipoBusqueda.value,
            tipoPedido: this.data.tipo,
        });
        this.loading = false;
        //this.service.cService.hideLoader();
        if(this._snackBar.valError(response)) {return;}
        this.listaProductos = response.payload;
        if(this.listaProductos.length == 0)
            this._snackBar.open('No se encontraron productos', 'w');
    }


    inicializarTabla() {
        let width = 90;
        let columns:any = [
            {name: 'Código', porcent: 10, prop: 'codigo_producto', mostrar: false},
            {name: 'Descripción', prop: 'nombre_producto', porcent: 47},
            {name: 'Bodega', prop: 'nombre_bodega',porcent: 9},
            {name: 'Exist. Farmacia', prop: 'existencias_farmacia', porcent: 6},
            {name: 'Total Exist. Farmacia', prop: 'total_existencias_farmacias', porcent: 6},
            {name: 'Exist. Bodega', prop: 'existencia', porcent: 6},
            {name: 'Disponible', prop: 'disponibilidad_bodega' , porcent: 6},
            {name: 'Solicitado',  porcent: 6 , prop: 'cantidad_solicitada', mostrar: false},
            {name: 'Opc', porcent: 4},
        ];
        this.columnas.cols = columns;
        console.log('this.columnas.cols', this.columnas.cols);
    }





    asignar(campo:string, $event){
        console.log('campo  *******************************' , $event);

        this[campo] = $event;
    }


    validaExistenciaCodigo(data){
        let disable=true;
        if(data.costo > 0){
            if( data.bodega !== this.service.emp.bodega && data.existe_producto_bodega_actual === 0){
                data.cantidad_solicitada="NE";
                return false;
            }
        }else{
          return false;
        }
        return disable;
    };

    async onIngresarProducto(event: any, producto: any){

        if (this.form.enterOrNoButton(event.which)) {
            let precioRegulado = parseFloat(producto.precio_regulado);
            if(parseInt(producto.cantidad_solicitada) > parseInt(producto.disponibilidad_bodega)) {
                this._snackBar.open(`LA CANTIDAD INGRESADA ${producto.cantidad_solicitada} ES MAYOR A LA DISPONIBLE ${producto.disponibilidad_bodega}`, 'e');
                producto.cantidad_solicitada = 0;
            }
            else if(producto.sw_regulado == '1' && precioRegulado <= 1)
                this._snackBar.open(`Esta marcado como regulado, pero no tiene preico regulado`, 'e');
            else if (producto.sw_regulado == '0' && precioRegulado > 0)
                this._snackBar.open(`Tiene precio regulado, pero no esta marcado como regulado`, 'e');
            else if (precioRegulado > 0 && parseFloat(producto.costo) >  precioRegulado)
                this._snackBar.open(`El valor del producto supera le precio regulado`, 'e');
            else if (!producto.tiene_costos)
                this._snackBar.open(`EL PRODUCTO NO TIENE COSTO DEFINIDO`, 'e');
            // else if (!producto.costo_contraria && this.data.tipo == 1)
            //     this._snackBar.open(`EL PRODUCTO NO TIENE COSTO EN LA BODEGA CONTRARIA`, 'e');
            else if(producto.cantidad_solicitada > 0){
                let validacion: any = await this.validarIngresoProducto(producto);
                if(validacion){
                    if(this.data.numeroPedido)
                        await this.insertarProductoPedido();
                    else
                        await this.insertarProductoPedidoTemporal(producto);

                }

            }

        }
        console.log('onIngresarProducto');

    }

    async insertarProductoPedido(){

    }

    async insertarProductoPedidoTemporal(producto){
        console.log('Entro pedido temporal', producto);
        let pedido = this.data;
        console.log('Entro pedido pedido.esTemporal', pedido.esTemporal);
        if(!pedido.esTemporal){
            if(!(await this.guardarEncabezadoPedidoTemporal()))
                return;
            this.data.esTemporal = true;
            // localStorageService.set("pedidotemporal", {
            //     farmacia: farmacia.getCodigo(),
            //     centroUtilidad: farmacia.getCentroUtilidadSeleccionado().getCodigo(),
            //     bodega: farmacia.getCentroUtilidadSeleccionado().getBodegaSeleccionada().getCodigo()
            // });
        }
        if(await this.guardarDetallePedidoTemporal(producto)) {
            if(this.tabla.texto.isEmpty(this.data.tipoProductoId)){
                this.data.tipoProductoId = producto.tipo_producto_id;
                this.tipoProducto =  this.tiposProducto[producto.tipo_producto_id];
            }
            this._snackBar.open(`Se ha agregado el producto correctamente.`);
        }
    }


    async guardarEncabezadoPedidoTemporal(){
        let response = await this.service.post('guardarPedidoTemporal', {
            tipo: this.data.tipo,
            observacion: this.data.observacion,
            urgenciaId: this.data.tipoUrgencia.urgencia_id,
            farmaciaDestino: this.data.farmacia.empresa_id,
            centroUtilidadDestino: this.data.centroUtilidad.centro_utilidad_id,
            bodegaDestino: this.data.bodega.bodega_id,
            empresaOrigen: this.service.emp.empresa_id,
            centroUtilidadOrigen: this.service.emp.centro_utilidad_id,
            bodegaOrigen: this.service.emp.bodega_id
        });
        if(this._snackBar.valError(response)) {return;}
        return true;
    }


    async guardarDetallePedidoTemporal(producto){
        let response = await this.service.post('ingresarDetallePedidoTemporal', {
            numeroPedido: this.data.farmacia.empresa_id + this.data.centroUtilidad.centro_utilidad_id + producto.codigo_producto +producto.empresa_id + producto.centro_utilidad + producto.bodega + this.service.emp.usuario_id,
            farmaciaDestino: this.data.farmacia.empresa_id,
            centroUtilidadDestino: this.data.centroUtilidad.centro_utilidad_id,
            bodegaDestino: this.data.bodega.bodega_id,
            cantidadSolicitada: producto.cantidad_solicitada,
            producto
        });
        if(this._snackBar.valError(response)) {return false;}
        return true;
    }


    async validarIngresoProducto(producto){
        if ((this.data.productos.length + 1) === 50)
            this._snackBar.open(`El pedido tiene 50 productos agregados`, 'e');
        else if (!this.tabla.texto.isEmpty(this.data.tipoProductoId) && this.data.tipoProductoId != producto.tipo_producto_id)
            this._snackBar.open(`El pedido solo puede contener productos del mismo tipo.`, `e`);
        else {
            let bloqueo = await this.verificarBloqueoProducto(producto);
            if(bloqueo.length > 0)
                this._snackBar.open(`El producto se encuentra bloqueado por el usuario ${bloqueo[0].nombre}`, `e`);
            else
                return true;
        }
        // else if (this.esProductoSeleccionado(producto))
        //     callback({msj: "El producto " + producto.getCodigoProducto() + " ya esta seleccionado", valido: false});
        return false;
    }


    async verificarBloqueoProducto(producto){
        console.log('this.data', this.data.farmacia, this.data);
        let result = await this.service.get('buscarUsuarioBloqueo', {
            farmaciaId: this.data.farmacia.empresa_id,
            centroUtilidadDestino: this.data.centroUtilidad.centro_utilidad_id,
            codigoProducto: producto.codigo_producto,
            empresaOrigenProducto: this.service.emp.empresa_id,
            centroUtilidadOrigenProducto: this.service.emp.centro_utilidad_id,
            bodegaOrigenProducto: this.service.emp.bodega_id
        });
        if(this._snackBar.valError(result)) {return;}
        return result.payload;
    }


    esProductoSeleccionado(producto){

    }


    obtenerTipoProdcucto(id){
        console.log("obtenerTipoProdcucto ------------------ ",this.tiposProducto)
        return this.tiposProducto.find((item) => item.id == id);
    }



    mostrarAlertaProducto(row){

    }


}
