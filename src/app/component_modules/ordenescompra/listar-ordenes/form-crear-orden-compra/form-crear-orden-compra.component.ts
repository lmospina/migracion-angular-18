import { Component, OnInit, Inject, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { ListarOrdenesComponent } from '../listar-ordenes.component';
import { OrdenesCompraService } from '../../../../services/ordenescompra/ordenesCompra.service';
import { ColumnMode } from '@swimlane/ngx-datatable';
import Texto from '../../../../helpers_g/texto';
import Tabla from '../../../../helpers_g/tabla';
import Fecha from '../../../../helpers_g/fecha';
import { MatStepper } from '@angular/material/stepper';
import { FormDetalleProducto } from './form-detalle-producto/form-detalle-producto.component';
import { formatDate } from '@angular/common';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import upload from 'src/app/helpers_g/global';
import { DialogConfirmComponent } from '../form-cargar-orden-compra/dialog-confirm/dialog-confirm.component';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { MatChipInputEvent } from '@angular/material/chips'; // Importación moderna
//import { MatLegacyChipInputEvent as MatChipInputEvent } from '@angular/material/legacy-chips';

@Component({
    selector: 'app-form-crear-orden-compra',
    templateUrl: './form-crear-orden-compra.component.html',
    styleUrls: ['./form-crear-orden-compra.component.scss']
})

export class FormCrearOrdenCompraComponent implements OnInit, AfterViewInit {

    empresaId: any;
    scrollH: boolean = false;
    proveedores: any[] = [];
    undNegocio: any[] = [];
    bodega: any[] = [];
    productosOrdenes: any[] = [];
    allproducts: any[] = [];
    productoDetalle: any[] = [];
    listadoDetalleOrdenCompra: any[] = [];
    subtotal: number = 0.000;
    iva: number = 0.000;
    total: number = 0.000;
    editing = {};
    hidden: boolean = false;
    codigoProducto: string = "";
    codigoOrdenCompra = "0";
    observacion = "";
    _width = "100%";
    proveedorSeleccionado = "";
    negocioSeleccionado = "";
    bodegaSeleccionada = "";
    tipoBodegaSeleccionada = "";
    productordenesObj = { columns: [] };
    allproductsobj = { columns: [] };
    ColumnWidth = { descripcion_producto: 300, opciones: 200 };
    ColumnName = {};
    ColumnMode = ColumnMode;
    administrarColumnasProductsOrdenes = { width_tabla: "100%", display_menu: "none" };
    placeholderBuscadores = "Filtrar productos";
    placeholderBuscarProducts = "Buscar";
    showStep = "show";
    filtroBusquedaProduct: string = "";
    filtroProductOrden: string;
    disableButton: boolean = true;
    metodoBodega = { get: "OrdenesCompraService.obtenerBodegas", list: "OrdenesCompraService.listarBodegas" };
    metodoProvedor = { get: "OrdenesCompraService.obtenerProveedores", list: "OrdenesCompraService.listarproveedores" };
    datosSeleccionados: any = null;
    tipoBusquedaSeleccionada = "1";
    validaProductoUpdateUnidades = "";
    validaProductoUpdateValor = "";
    validaProductoUpdate = "";
    tiposBusqueda = [
        { viewValue: "Codigo/Descripcion", value: "1", placeholder: "Codigo/Descripcion" },
        { viewValue: "Molecula", value: "2", placeholder: "Molecula" }
    ];
    detalleProductos: any[] = [];
    productosSeleccionados: any[] = [];
    vistaDisable: boolean = false;
    config = { ctrl: this };
    listarDetalleOCConNovedad: any[] = []
    columnas: any = { ...this.tabla.columnas };
    columnas3: any = { ...this.tabla.columnas };
    columnas2: any = { ...this.tabla.columnas };
    laboratorio: any;
    tituloClick: String = 'Click para editar'
    listaProveedores: any = []
    valueProveedores: any
    listaBodegas: any = []
    valueBodegas: any
    opened_: boolean;
    borrarBodega: boolean = false
    @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_1: ElementRef;
    @ViewChild('my_table_0', { static: false, read: ElementRef }) my_table_0: ElementRef;
    @ViewChild('my_table_2', { static: false, read: ElementRef }) my_table_2: ElementRef;

    constructor(
        public dialogRef: MatDialogRef<ListarOrdenesComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private OrdenesCompraService: OrdenesCompraService,
        private _snackBar: SnackBarService,
        public dialog: MatDialog,
        public texto: Texto,
        public tabla: Tabla,) {
        dialogRef.disableClose = true;
    }


    ngAfterViewInit(): void {
        const item1 = this.my_table_1?.nativeElement;
        if (item1) {
            new ResizeObserver((entries) => {
                this.columnas2.cols = this.tabla.responseTabla(this.columnas2.cols, entries);
            }).observe(item1);
        }

        const item2 = this.my_table_2?.nativeElement;
        if (item2) {
            new ResizeObserver((entries) => {
                this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
            }).observe(item2);
        }

        const item3 = this.my_table_0?.nativeElement;
        if (item3) {
            new ResizeObserver((entries) => {
                this.columnas3.cols = this.tabla.responseTabla(this.columnas3.cols, entries);
            }).observe(item3);
        }

    }

    async ngOnInit() {
        // console.log("this.data.vista ----------------------------------- ", this.data);
        await this.subscribeOpenedMenu()
        await this.inicializarTablaProductos()
        await this.inicializarTablaNew();
        this.ngAfterViewInit()
        await this.tabla.resizeTable(300);

        if (this.data.vista != 0) {
            if (this.data.vista == 1 || this.data.vista == 3) {
                this.vistaDisable = true
                this.disableButton = true
                await this.inicializarTablaProductos()
                this.ngAfterViewInit()
                await this.tabla.resizeTable(300);
            }

            this.codigoOrdenCompra = this.data.orden
            this.undNegocio.push(this.data.undNegocioVista)
            this.proveedores.push(this.data.proveedorVista)
            this.bodega.push(this.data.bodegaVista)
            this.observacion = this.data.observacion

            this.negocioSeleccionado = this.undNegocio[0].id
            this.proveedorSeleccionado = this.proveedores[0].id
            this.bodegaSeleccionada = this.bodega[0].id
            this.validarDatos()

        }

        this.empresaId = JSON.parse(localStorage.getItem("data") || '{}').empresa_id;
        if (this.data.vista != 3 && this.data.vista == 0) {
            await this.listarDetalleOrdenCompra()
            // this.inicializarTabla(this.productordenesObj, this.productosOrdenes);
            await this.inicializarTablaProductos()
            await this.inicializarTablaNew();
            // this.resizeTable(600);
            this.ngAfterViewInit()
            this.tabla.resizeTable(600)
            this.undNegocio.push(this.data.undNegocioVista)
            this.negocioSeleccionado = this.undNegocio[0].id
        } else if (this.data.vista == 3) {
            await this.inicializarTablaNovedades()
            this.ngAfterViewInit()
            await this.tabla.resizeTable(300)
        } else if (this.data.vista != 3 && this.data.vista != 0) {
            // console.log("this.data.vista != 3 && this.data.vista != 0 -------------- ", this.data);

            await this.listarProveedores('')
            this.valueProveedores = this.listaProveedores.find(item => item.codigo_proveedor_id === this.data.proveedorVista.codigo_proveedor_id)
            // console.log("this.valueProveedores --------------------------- ", this.valueProveedores);

            await this.listarBodegas(this.data.bodegaVista.tercero_id)
            this.valueBodegas = this.listaBodegas.find(item => item.tercero_id === this.data.bodegaVista.tercero_id
                                                         && item.tipo_id_tercero === this.data.bodegaVista.tipo_id_tercero)


            await this.listarDetalleOrdenCompra()
            // this.inicializarTabla(this.productordenesObj, this.productosOrdenes);
            await this.inicializarTablaProductos()
            await this.inicializarTablaNew();
            // this.resizeTable(600);
            this.ngAfterViewInit()
            await this.tabla.resizeTable(300)
        }

        this.ngAfterViewInit()
    }

    async listarProveedores(obj) {
        this.OrdenesCompraService.comunicacionesService.showLoader()
        let result = await this.OrdenesCompraService.get('listarProveedores', { obj })
        this.OrdenesCompraService.comunicacionesService.hideLoader()
        if (this._snackBar.valError(result)) return []
        result.payload.forEach(element => {
            element.descripcion = element.nombre_proveedor
            element.id = element.codigo_proveedor_id
        });
        return this.listaProveedores = result.payload
    }

    async listarBodegas(obj) {
        this.OrdenesCompraService.comunicacionesService.showLoader()
        let result = await this.OrdenesCompraService.get('listarBodegas', { obj })
        this.OrdenesCompraService.comunicacionesService.hideLoader()
        if (this._snackBar.valError(result)) return []
        result.payload.forEach(element => {
            element.descripcion = element.nombre_tercero + " - " + element.direccion
            element.id = element.tercero_id
            element.tipoIdTercero = element.tipo_id_tercero
        });
        return this.listaBodegas = result.payload
    }


    async removerBodega() {
        if (!this.borrarBodega) {
            this.borrarBodega = true
            await this.guardarBodega()
        }

        this.valueBodegas = undefined
        this.bodegaSeleccionada = '';
        this.tipoBodegaSeleccionada = '';
    }

    async guardarBodega() {
        if (this.codigoOrdenCompra != '0') {
            this.OrdenesCompraService.comunicacionesService.showLoader()
            let terceroDestino = {
                tercero_id: this.valueBodegas?.tercero_id,
                tipo_id_tercero: this.valueBodegas?.tipo_id_tercero,
                ordenCompraId: this.codigoOrdenCompra
            }

            let obj = {
                terceroDestino: terceroDestino,
                borrarBodega: this.borrarBodega
            }

            let result = await this.OrdenesCompraService.post('guardarBodega', obj)
            this.OrdenesCompraService.comunicacionesService.hideLoader()
            if (this._snackBar.valError(result)) return []
        }
    }

    validaTitulo(producto) {
        if (producto.sw_regulado == 1) {
            if (producto.sw_regulado == 1 && parseFloat(producto.ultima_compra) > parseFloat(producto.precio_regulado)) {
                this.tituloClick = 'Costo mayor al precio regulado'
                return this.tituloClick
            } else {
                this.tituloClick = 'Click para editar'
                return this.tituloClick
            }
        } else {
            this.tituloClick = 'Click para editar'
            return this.tituloClick
        }
    }

    validaCostoMayor(producto) {
        if (producto.tiene_valor_pactado == 1 || producto.sw_regulado == 1) {
            if (parseFloat(producto.ultima_compra) > parseFloat(producto.precio_regulado)) {
                return false
            } else if (producto.sw_regulado == 1) {
                return true
            }
            return false
            // if (producto.sw_regulado == 1){
            //   return true
            // }else{
            //   return false
            // }
        } else {
            if (producto.sw_regulado != 1) {
                return true
            }
            return true

        }
    }

    validaVista(producto) {
        if (producto.tiene_valor_pactado == 1 || producto.sw_regulado == 1) {
            if (parseFloat(producto.ultima_compra) > parseFloat(producto.precio_regulado)) {
                return true
            } else if (producto.sw_regulado == 1) {
                return false
            }
            return true
            // if (producto.sw_regulado == 1){
            //   return false
            // }else{
            //   return true
            // }
        } else {
            if (producto.sw_regulado != 1) {
                return false
            }
            return false
        }
    }

    validaConvenciones(producto) {
        if (producto.sw_regulado == 1) {
            if (parseFloat(producto.ultima_compra) > parseFloat(producto.precio_regulado)) {
                this._snackBar.open("Error costo ultima compra es mayor al precio regulado ($ " + producto.precio_regulado + ") ", "e")
                return true
            } else {
                return false
            }
        } else {
            return false
        }

    }

    async asignar(campo: string, $event) {
        this[campo] = $event;
        if (campo == 'valueProveedores') {
            this.proveedorSeleccionado = $event.id
            // console.log("$event ------------------------ ", $event);

            if ($event.observacion_contrato) {

                this.observacion = $event.observacion_contrato
            }
        } else if (campo == 'valueBodegas') {
            this.bodegaSeleccionada = $event.id;
            this.tipoBodegaSeleccionada = $event.tipoIdTercero;
            this.borrarBodega = false
            await this.guardarBodega()
        }
    }

    async buscadorDetalleOCConNovedad(event: any) {
        if (event.which === 13 || event.which === 1 || event.which === 0) {
            if (event.which === 0) {
                this.filtroBusquedaProduct = event.value
            } else {
                this.filtroBusquedaProduct = event.target.value
            }
            await this.obtenerDetalleOCConNovedad();
            this.inicializarTablaNovedades()
            this.tabla.resizeTable(300)
        }
    }

    async obtenerDetalleOCConNovedad() {
        let obj = {
            numeroOrden: this.codigoOrdenCompra,
            terminoBusqueda: this.filtroBusquedaProduct
        }
        const listarDetalleOCConNovedad = await this.OrdenesCompraService.listarDetalleOrdenCompraConNovedades(obj)
        this.listarDetalleOCConNovedad = listarDetalleOCConNovedad.payload
        this.productosOrdenes = this.listarDetalleOCConNovedad

        this.calculoPantallaOrdenCompra()
    }

    opcionesNovedades(item, codigoProducto, rowIndex) {

        let data = {
            item: item,
            ordenCompraId: this.codigoOrdenCompra,
            codigoProducto: codigoProducto,
            observacionesNovedades: this.data.observacionesNovedades,
            novedadProducto: this.listarDetalleOCConNovedad,
            mnsj: '',
            rowIndex: rowIndex
        }

        if (item != 3) {

            let maxWidth = '35vw'
            let maxHeight = '80vh'

            if (item == 0) {
                maxWidth = '35vw'
                maxHeight = '31vh'
            }

            const dialogRef = this.dialog.open(novedadesProductos, {
                data: data,
                maxWidth: maxWidth,
                maxHeight: maxHeight,
                height: '100%',
                width: '100%',
            });
            dialogRef.afterClosed().subscribe(async result => {
                this.buscadorDetalleOCConNovedad({ which: 0, value: '' })
            })
        } else {
            data.mnsj = "Desea eliminar la novedad?"
            const dialogRef = this.dialog.open(mensajeAlerta, { data: data, height: '100%', width: '100%', maxWidth: '25vw', maxHeight: '30vh', })
            dialogRef.afterClosed().subscribe(async result => {
                if (result.aceptClick) {
                    this.buscadorDetalleOCConNovedad({ which: 0, value: '' })
                }
            })
        }

    }

    inicializarTablaNovedades() {
        let columns: any = [
            { name: 'Codigo Producto', prop: 'codigo_producto', porcent: 5 },
            { name: 'Descripcion', prop: 'descripcion_producto', porcent: 30 },
            { name: 'Novedad', prop: 'novedad', porcent: 3 },
            { name: 'F/Disponible', prop: '', porcent: 3 },
            { name: 'Observacion', prop: 'descripcion_novedad', porcent: 20 },
            { name: 'Archivos', prop: 'cantidad_archivos', porcent: 3 },
            { name: 'Opciones', prop: 'opciones', porcent: 5 },
        ];
        this.columnas3.cols = columns;
    }

    obtenerProveedor(event: any) {
        // console.log("obtenerProveedor ------------------ ", event);
        this.proveedorSeleccionado = event.id;
        this.validarDatos();
    }
    obtenerUnidadNegocio(event: any) {
        this.negocioSeleccionado = event.id;
        this.validarDatos();
    }
    obtenerBodega(event: any,) {
        this.bodegaSeleccionada = event.id;
        this.tipoBodegaSeleccionada = event.tipoIdTercero;
    }
    obtenerObservacion(event: any) {
        this.observacion = event;
        this.validarDatos();
    }
    obtenerTipoBusqueda($event) {//event trae todo el objeto seleccionado, no solo el id
        this.tipoBusquedaSeleccionada = $event;
    }

    validarDatos() {
        if (this.data.vista != 3) {
            this.disableButton = (this.negocioSeleccionado !== "" && this.proveedorSeleccionado !== "" && this.observacion !== "" && this.data.vista !== 1) ? false : true;
        }
    }

    validaButtonBP(): boolean {
        if (this.negocioSeleccionado != "" && this.proveedorSeleccionado != "" && this.observacion != '' && this.data.vista !== 1) {
            return false
        } else {
            return true
        }
    }

    inicializarTablaNew() {
        let width = 150;
        let columns: any = [
            { name: 'Codigo Producto', prop: 'codigo_producto', porcent: 5 },
            { name: 'Descripcion', prop: 'descripcion_producto', porcent: 35 },
            { name: 'Estado Invima', prop: 'estado_invima', porcent: 3 },
            { name: 'Precio Regulado', prop: 'precio_regulado', porcent: 4 },
            { name: 'Ultima Compra', prop: 'ultima_compra', porcent: 4 },
            { name: 'Cantidad', prop: 'cantidad', porcent: 4 },
            { name: 'Opciones', prop: 'opciones', porcent: 3 },
        ];
        this.columnas.cols = columns
    }

    subscribeOpenedMenu() {
        this.OrdenesCompraService.comunicacionesService.opened_.subscribe(opened_ => {
            this.opened_ = opened_
            this.tabla.resizeTable(600)
        })
    }


    inicializarTablaProductos() {
        let width = 150;
        let columns2: any = [
            { name: 'Codigo Producto', prop: 'codigo_producto', porcent: 5 },
            { name: 'Descripcion', prop: 'descripcion_producto', porcent: 35 },
            { name: 'Negociacion', prop: 'politicas', porcent: 15 },
            { name: 'Cantidad Solicitada', prop: 'cantidad_solicitada', porcent: 2 },
            { name: 'Cantidad Pendiente', prop: 'cantidad_pendiente', porcent: 2 },
            { name: 'Iva', prop: 'iva', porcent: 2 },
            { name: 'Ultima Compra', prop: 'ultima_compra', porcent: 4 },
            { name: 'Opciones', prop: 'opciones', porcent: 2 },
        ];
        this.columnas2.cols = columns2
    }


    resizeTable(time: number) {
        setTimeout(() => window.dispatchEvent(new Event('resize')), time);
    }

    addModalStep(stepper: MatStepper, value: string, event: any) {
        if (event.screenX !== 0) {
            this.showStep = "temporal";
            (value === "hide") ? stepper.next() : stepper.previous();
            if (value == "hide")
                this.initProductosOrdenes();
            setTimeout(() => {
                this.showStep = value;
            }, 100);
        }
    }

    async initProductosOrdenes() {
        await this.listarAllProducts();
        // this.inicializarTabla(this.allproductsobj, this.allproducts);
        // this.resizeTable(600);
        this.inicializarTablaNew()
        this.ngAfterViewInit()
        this.tabla.resizeTable(600)
    }

    async listarAllProducts() {
        let proveedorId: any;
        let laboratorio_id: any
        if (this.data.vista == '2') {
            proveedorId = this.data.proveedorId
        } else {
            proveedorId = this.proveedorSeleccionado
        }

        if (this.laboratorio == null) {
            laboratorio_id = ''
        } else {
            laboratorio_id = this.laboratorio.laboratorio_id
        }

        let obj = {
            empresaId: JSON.parse(localStorage.getItem("usuario") || '{}').rol.empresa_id.toString(),
            tipoBusqueda: this.tipoBusquedaSeleccionada,
            terminoBusqueda: this.filtroBusquedaProduct,
            proveedorId: proveedorId,
            laboratorioId: laboratorio_id
        };

        const listallProducts = await this.OrdenesCompraService.obtenerAllProductsOrdenes(obj);
        this.allproducts = this.OrdenesCompraService.listarAllProductsOrdenes(listallProducts);

    }

    async buscadorProductosOrden(event: any, filtro: any) {
        if (event.which === 13 || event.which === 1) {
            this.filtroBusquedaProduct = (event.which === 13 || event.which === 1) ? event.target.value : filtro;
            await this.initProductosOrdenes();
        }
    }

    //Funcion la cual actualiza el los datos de ciertos campos con lo que se digite
    updateValue(event, cell, rowIndex) {
        console.log("cell ----------------------- ", event)
        // this.editing[rowIndex + '-' + cell] = false;
        // this.allproducts[rowIndex][cell] = event;
        // this.allproducts = [...this.allproducts];
    }

    //Funcion donde se realiza el cambio visual de cantidad de unidades y el valor del producto
    // 0 cambio en cantidad de unidades
    // 1 cambio en valor del prodcuto
    updateValueProductos(value) {
        this.validaProductoUpdate = value;
        // this.editing[rowIndex + '-' + cell] = false;
        // this.productosOrdenes[rowIndex][cell] = event;
        // this.productosOrdenes = [...this.productosOrdenes];
        // this.valueDespachador = this.listaOperarios.find(item => item.operario_id === row.operario_id)
        // console.log('UPDATED!', this.productosOrdenes[rowIndex][cell]);
    }

    hiddenValue(obj) {
        this.hidden = obj;
    }

    //Obtiene la informacion de detalle de un producto y la envia a ventana de detalle
    async formularioDetalleProducto(codProducto, rowIndex, event) {

        if (event.pointerType == 'mouse') {
            this.codigoProducto = codProducto.codigo_producto;
            let proveedorId: any;
            let laboratorio_id: any
            if (this.data.vista == '2') {
                proveedorId = this.data.proveedorId
            } else {
                proveedorId = this.proveedorSeleccionado
            }

            if (this.laboratorio == null) {
                laboratorio_id = ''
            } else {
                laboratorio_id = this.laboratorio.laboratorio_id
            }

            let obj = {
                empresaId: JSON.parse(localStorage.getItem("usuario") || '{}').rol.empresa_id.toString(),
                terminoBusqueda: this.codigoProducto,
                proveedorId: proveedorId,
                laboratorioId: laboratorio_id
            }

            const detalleProducto = await this.OrdenesCompraService.obteneProductOrdenes(obj);
            this.productoDetalle = this.OrdenesCompraService.listaProductOrdenes(detalleProducto);

            const dialogRef = this.dialog.open(FormDetalleProducto, { data: this.productoDetalle[0] });
            dialogRef.afterClosed().subscribe(result => {
                if (result !== undefined) {
                    this.editing[rowIndex + '-' + 'cantidad'] = false;
                    this.allproducts[rowIndex]['cantidad'] = result.cantidad;
                    this.allproducts = [...this.allproducts];
                    this.editing[rowIndex + '-' + 'ultima_compra'] = false;
                    this.allproducts[rowIndex]['ultima_compra'] = result.ultima_compra;
                    this.allproducts = [...this.allproducts];
                }
            });
        }
    }

    //Inserta orden de compra y detalle sobre esta orden
    async insertarOrdenCompra(rowIndex, producto) {
        // let valueDetalleProductos = this.detalleProductos.find(item => item.codigo_producto == rowIndex.codigo_producto)
        let obj = {
            numeroOrden: this.codigoOrdenCompra
        };
        this.OrdenesCompraService.comunicacionesService.showLoader()
        const dataListDetalleOrdenCompra = await this.OrdenesCompraService.obtenerDetalleOrdenCompra(obj);
        this.OrdenesCompraService.comunicacionesService.hideLoader()
        this.productosOrdenes = this.OrdenesCompraService.listaDetalleOrdenCompra(dataListDetalleOrdenCompra);

        this.OrdenesCompraService.comunicacionesService.showLoader()
        let validaProducto = this.productosOrdenes.find(item => item.codigo_producto == producto.codigo_producto)

        console.log("validaProducto ------------------ ", validaProducto);
        if (!validaProducto) {
            if (!this.validaConvenciones(producto)) {
                this.codigoProducto = producto.codigo_producto;
                let cantidad = producto.cantidad;
                let valor = producto.ultima_compra;
                let iva = producto.iva;

                if (this.codigoOrdenCompra == "0") {
                    if (producto.cantidad > 0) {
                        let obj = {
                            codigoProveedorId: this.proveedorSeleccionado,
                            empresaId: JSON.parse(localStorage.getItem("usuario") || '{}').rol.empresa_id.toString(),
                            fechaOrden: formatDate(new Date(), "yyyy/MM/dd", "en"),
                            usuarioId: JSON.parse(localStorage.getItem("usuario") || '{}').rol.usuario_id,
                            estado: "1",
                            negocioSeleccionado: this.negocioSeleccionado,
                            observacion: this.observacion,
                            empresaIdPedido: JSON.parse(localStorage.getItem("data") || '{}').empresa_id,
                            centroUtilidadPedido: JSON.parse(localStorage.getItem("data") || '{}').centro_utilidad_id,
                            bodegaPedido: JSON.parse(localStorage.getItem("data") || '{}').bodega_id,
                            terceroId: this.bodegaSeleccionada,
                            tipoTerceroId: this.tipoBodegaSeleccionada
                        }

                        const insertOrdenCompra = await this.OrdenesCompraService.insertarOrdenCompra(obj)
                        let listOrdenCompra = this.OrdenesCompraService.insertarOrdenCompraDetalle(insertOrdenCompra)
                        this.codigoOrdenCompra = listOrdenCompra[0].orden_pedido_id;

                        if (this.codigoOrdenCompra != "") {
                            this._snackBar.open(" Orden de compra registrada correctamente ", "s")
                        }
                        this.insertarProductoOrdenC(this.codigoOrdenCompra, this.codigoProducto, cantidad, valor, iva);
                        this.eliminarFilaSeleccionada(rowIndex);
                        this.OrdenesCompraService.comunicacionesService.hideLoader()
                    } else {
                        this.OrdenesCompraService.comunicacionesService.hideLoader()
                        this._snackBar.open(" Debe ingresar una cantidad valida ", "w")
                    }
                } else {
                    if (producto.cantidad > 0) {
                        this.insertarProductoOrdenC(this.codigoOrdenCompra, this.codigoProducto, cantidad, valor, iva);
                        this.eliminarFilaSeleccionada(rowIndex);
                        this.OrdenesCompraService.comunicacionesService.hideLoader()
                    } else {
                        this.OrdenesCompraService.comunicacionesService.hideLoader()
                        this._snackBar.open(" Debe ingresar una cantidad valida ", "w")
                    }
                }
            }
        } else {
            this.OrdenesCompraService.comunicacionesService.hideLoader()
            this._snackBar.open(" No es posible insertar el mismo producto más de una vez en la orden de compra ", "e")
        }



    }

    async insertarProductoOrdenC(codigoOrdenCompra, codigoProducto, cantidad, valor, iva) {

        let obj = {
            ordenPedidoId: codigoOrdenCompra,
            productoId: codigoProducto,
            cantidad: cantidad,
            valor: valor,
            iva: iva,
            vista: this.data.vista
        }
        this.OrdenesCompraService.comunicacionesService.showLoader();
        const insertProductoOrdenC = await this.OrdenesCompraService.insertarProductoOrdenC(obj)
        this.OrdenesCompraService.comunicacionesService.hideLoader()


        if (this._snackBar.valError(insertProductoOrdenC)) return;

        try {
            if (this.data.vista == '2') {
                this._snackBar.open(" Producto registrado correctamente ", "s")

                let detalle = {
                    codigoOrdenCompra: codigoOrdenCompra,
                    codigoProducto: codigoProducto,
                    descripcion: "insertarProductoOrdenCompra",
                    descripcionAccion: "Insertar producto"
                }

                let parametro = {
                    orden_compra_id: codigoOrdenCompra,
                    codigo_Producto: codigoProducto,
                    usuario_id: JSON.parse(localStorage.getItem("usuario") || '{}').rol.usuario_id,
                    tabla: 'compras_ordenes_pedidos_detalle',
                    accion: '0',
                    anterior: JSON.stringify({ "producto": "" }),
                    actual: JSON.stringify({ "producto": codigoProducto }),
                    detalle: JSON.stringify(detalle),
                    fecha: new Date()
                };

                const insertarOrdenCompraLogs = await this.OrdenesCompraService.insertarOrdenCompraLogs(parametro);

                if (this._snackBar.valError(insertarOrdenCompraLogs)) return;

            } else {
                setTimeout(() => {
                    this._snackBar.open(" Producto registrado correctamente ", "s")
                }, 3001)
            }
        } catch (error) {
            if (this._snackBar.valError(insertProductoOrdenC)) return;
        }

    }

    agregarInformacionObservacion(): void {
        this.productosOrdenes.forEach(producto => {
            if (producto.condicion1) {
                producto.politicas += ` - ${producto.condicion1} `;
            }
            if (producto.condicion2) {
                producto.politicas += `- ${producto.condicion2} `;
            }
            if (producto.negociacion) {
                producto.politicas += `- ${producto.negociacion} `;
            }
        });

        console.log(this.observacion);
    }

    async listarDetalleOrdenCompra() {
        if (this.codigoOrdenCompra != '0') {
            this.OrdenesCompraService.comunicacionesService.showLoader()
            let obj = {
                numeroOrden: this.codigoOrdenCompra
            };
            const dataListDetalleOrdenCompra = await this.OrdenesCompraService.obtenerDetalleOrdenCompra(obj);
            this.OrdenesCompraService.comunicacionesService.hideLoader()
            this.productosOrdenes = this.OrdenesCompraService.listaDetalleOrdenCompra(dataListDetalleOrdenCompra);
            console.log("this.productosOrdenes -------------------- ", this.productosOrdenes);
            this.agregarInformacionObservacion();

            await this.inicializarTablaProductos()
            await this.ngAfterViewInit()
            this.tabla.resizeTable(600)
        }





        if (this.productosOrdenes.length > 0 && this.productosOrdenes[0].codigo_producto !== null) {
            this.calculoPantallaOrdenCompra();
            // this.inicializarTablaProductos(this.productordenesObj, this.productosOrdenes)
            this.inicializarTablaProductos()
            this.tabla.resizeTable(600)
        }

    }

    calculoPantallaOrdenCompra() {
        this.subtotal = 0;
        this.iva = 0;
        this.total = 0;

        if (this.productosOrdenes.length > 1) {
            for (let index = 0; index < this.productosOrdenes.length; index++) {
                let subtotal = Number(this.productosOrdenes[index].subtotal);
                this.subtotal = subtotal + this.subtotal

                let iva = Number(this.productosOrdenes[index].valor_iva);
                this.iva = iva + this.iva

                let total = Number(this.productosOrdenes[index].total)
                this.total = total + this.total
            }
        } else {
            this.subtotal = this.productosOrdenes[0].subtotal
            this.iva = this.productosOrdenes[0].valor_iva
            this.total = this.productosOrdenes[0].total
        }
        this.subtotal = Math.round((this.subtotal + Number.EPSILON) * 100) / 100;
        this.iva = Math.round((this.iva + Number.EPSILON) * 100) / 100;
        this.total = Math.round((this.total + Number.EPSILON) * 100) / 100;
    }


    eliminarFilaSeleccionada(rowIndex) {
        this.allproducts.splice(rowIndex, 1);
        this.allproducts = [...this.allproducts];
    }

    cancelClick(): void {
        this.dialogRef.close();
    }

    async aceptClick(parametro) {
        if (parseInt(this.codigoOrdenCompra) > 0) {
            await this.modificarObservacion()
        }
        this.dialogRef.close(parametro);
    }

    async modificarObservacion() {
        this.observacion
        let obj = {
            observacion: this.observacion,
            numero_orden: this.codigoOrdenCompra
        }
        let result = await this.OrdenesCompraService.post('modificarObservacion', obj)
        if (this._snackBar.valError(result)) return []
        return result.payload
    }

    // async listarBodegas(obj){
    //   let result = await this.OrdenesCompraService.get('listarBodegas', {obj})
    //   if(this._snackBar.valError(result)) return []
    //   result.payload.forEach(element => {
    //     element.descripcion = element.nombre_tercero+" - "+element.direccion
    //     element.id = element.tercero_id
    //     element.tipoIdTercero = element.tipo_id_tercero
    //   });
    //   return this.listaBodegas = result.payload
    // }

    async actulizarProductos(rowIndex) {
        let ultimaCompra = rowIndex.ultima_compra
        let cantidadSolicitada = rowIndex.cantidad_solicitada //this.productosOrdenes[rowIndex].cantidad_solicitada
        let detalleAnterior;
        let detalleActual;

        console.log("this.actulizarProductos -------------------------- ", rowIndex);
        // this.valueDespachador = this.listaOperarios.find(item => item.operario_id === row.operario_id)

        if (this.codigoOrdenCompra != '0') {
            let data = {
                numeroOrden: this.codigoOrdenCompra
            };

            const dataListDetalleOrdenCompra = await this.OrdenesCompraService.obtenerDetalleOrdenCompra(data);
            this.detalleProductos = this.OrdenesCompraService.listaDetalleOrdenCompra(dataListDetalleOrdenCompra);


            let valueDetalleProductos = this.detalleProductos.find(item => item.codigo_producto == rowIndex.codigo_producto)

            let cantidadAnterior = valueDetalleProductos.cantidad_solicitada
            let valorAnterior = valueDetalleProductos.ultima_compra

            let obj = {
                itemId: rowIndex.item_id,
                ordenPedidoId: this.codigoOrdenCompra,
                codigoProducto: rowIndex.codigo_producto,
                ultimaCompra: ultimaCompra,
                cantidadSolicitada: cantidadSolicitada
            }

            const dataActualizarProducto = await this.OrdenesCompraService.updateDetalleOrdenCompra(obj)

            if (dataActualizarProducto.error == false) {

                this._snackBar.open(" Modificación realizada con exito ", "s")

                let detalle = {
                    codigoOrdenCompra: this.codigoOrdenCompra,
                    codigoProducto: rowIndex.codigo_producto,
                    cantidadSolicitada: rowIndex.cantidad_solicitada,
                    valor: rowIndex.ultima_compra,
                    descripcion: "updateDetalleOrdenCompra",
                    descripcionAccion: "modifico (unidad y/o valor)"
                }

                if (this.validaProductoUpdate == '0') {
                    detalleAnterior = JSON.stringify({ "cantidad_solicitada": cantidadAnterior });
                    detalleActual = JSON.stringify({ "cantidad_solicitada": rowIndex.cantidad_solicitada });
                } else if (this.validaProductoUpdate == '1') {
                    detalleAnterior = JSON.stringify({ "valor": valorAnterior });
                    detalleActual = JSON.stringify({ "valor": rowIndex.ultima_compra });
                }

                let parametro = {
                    orden_compra_id: this.codigoOrdenCompra,
                    codigo_Producto: rowIndex.codigo_producto,
                    usuario_id: JSON.parse(localStorage.getItem("usuario") || '{}').rol.usuario_id,
                    tabla: 'compras_ordenes_pedidos_detalle',
                    accion: '2',
                    anterior: detalleAnterior,
                    actual: detalleActual,
                    detalle: JSON.stringify(detalle),
                    fecha: new Date()
                };

                const insertarOrdenCompraLogs = await this.OrdenesCompraService.insertarOrdenCompraLogs(parametro);

            } else {
                this._snackBar.open(" No se pudo realizar la modificacion ", "e")
            }

            this.listarDetalleOrdenCompra();
        }

    }

    async eliminarProductosOrdenCompra(rowIndex) {
        let data = {
            codigoProducto: rowIndex.codigo_producto,
            descripcionProducto: rowIndex.descripcion_producto, //this.productosOrdenes[rowIndex].cantidad_solicitada
            ordenPedidoId: this.codigoOrdenCompra,
            itemId: rowIndex.item_id,
        }

        const dialogRef = this.dialog.open(eliminarProducto, { data: data });
        dialogRef.afterClosed().subscribe(async result => {
            try {
                if (result.eliminar = '1') {
                    if (result.error == false) {

                        let detalle = {
                            codigoOrdenCompra: this.codigoOrdenCompra,
                            codigoProducto: rowIndex.codigo_producto,
                            descripcion: "eliminarProductosOrdenCompra",
                            descripcionAccion: "elimino producto"
                        }

                        let parametro = {
                            orden_compra_id: this.codigoOrdenCompra,
                            codigo_Producto: rowIndex.codigo_producto,
                            usuario_id: JSON.parse(localStorage.getItem("usuario") || '{}').rol.usuario_id,
                            tabla: 'compras_ordenes_pedidos_detalle',
                            accion: '0',
                            anterior: JSON.stringify({ "producto": rowIndex.codigo_producto }),
                            actual: JSON.stringify({ "producto": "" }),
                            detalle: JSON.stringify(detalle),
                            fecha: new Date()
                        };

                        const insertarOrdenCompraLogs = await this.OrdenesCompraService.insertarOrdenCompraLogs(parametro);

                        this._snackBar.open(" Producto eliminado correctamente ", "s")
                        this.listarDetalleOrdenCompra();
                    } else {
                        this._snackBar.open(" Fallo al eliminar producto ", "e")
                        this.listarDetalleOrdenCompra();
                    }
                }
            } catch (error) {
                console.log("Eliminar producto fallido");
            }


        });
    }
}

//Componente que muestra pantalla de confirmacion al eliminar un producto
@Component({
    selector: 'app-form-crear-orden-compra',
    templateUrl: './form-eliminar-producto.html',
    styleUrls: ['./form-crear-orden-compra.component.scss']
})

export class eliminarProducto implements OnInit {

    codigoProducto: any = "";
    descripcionProducto: any = "";

    constructor(
        public dialogRef: MatDialogRef<eliminarProducto>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private OrdenesCompraService: OrdenesCompraService,) { }

    ngOnInit() {
        this.codigoProducto = this.data.codigoProducto;
        this.descripcionProducto = this.data.descripcionProducto;
    }

    async aceptClick(eliminar) {
        let obj = {
            itemId: this.data.itemId,
            ordenPedidoId: this.data.ordenPedidoId,
            codigoProducto: this.data.codigoProducto
        }
        const dataEliminarProducto = await this.OrdenesCompraService.eliminarProductoOrdenCompra(obj);

        let datosEliminar = {
            error: dataEliminarProducto.error,
            eliminar: eliminar
        }

        this.dialogRef.close(datosEliminar);
    }

}

export interface Email {
    value: string;
}


//Componente que muestra pantalla de novedades
@Component({
    selector: 'app-form-crear-orden-compra',
    templateUrl: './form-novedades.html',
    styleUrls: ['./form-crear-orden-compra.component.scss']
})

export class novedadesProductos implements OnInit {

    item: any
    codigoProducto: any
    observacionesNovedades: any
    observacion: any
    vistaDisable: boolean = false
    _width = "100%"
    listarArchivosNovedadProducto: any
    novedadProducto: any
    disableButton: boolean
    novedadXDefecto: any
    rowIndex: any
    addOnBlur = true;
    readonly separatorKeysCodes = [COMMA, ENTER] as const;
    emails: Email[] = [{ value: 'desarrollo2@duanaltda.com' }]
    datos = {
        tipo: undefined,
        novedadSelecionada: {},
        observacion: '',
        fechaCreacion: this.fecha.dateFrmt1(this.fecha.getFechaIncial()),
    }
    respuestaUpload: any;
    files: any;
    novedadId: any
    cargarArchivoNovedades: any
    correos: any
    columnas: any = { ...this.tabla.columnas };

    constructor(
        public dialogRef: MatDialogRef<novedadesProductos>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private OrdenesCompraService: OrdenesCompraService,
        public fecha: Fecha,
        private _snackBar: SnackBarService,
        public dialog: MatDialog,
        public tabla: Tabla,) { }

    ngOnInit() {
        this.inicializarTablaArchivoNov()
        this.tabla.resizeTable(300)
        this.item = this.data.item
        this.rowIndex = this.data.rowIndex

        if (this.item == 0) {
            this.novedadProducto = this.data.novedadProducto
        } else {
            this.novedadProducto = this.data.novedadProducto[this.rowIndex]
        }
        this.observacionesNovedades = this.data.observacionesNovedades
        this.codigoProducto = this.data.codigoProducto
        this.rowIndex = this.data.rowIndex

        if (this.item == 2) {
            this.novedadXDefecto = this.observacionesNovedades.filter(novedad => novedad.id === this.novedadProducto.id_observacion)
            this.novedadXDefecto = this.novedadXDefecto[0]
            console.log("novedadXDefecto -------------- ", this.novedadXDefecto);

            this.datos.novedadSelecionada = this.novedadXDefecto
            this.datos.observacion = this.novedadProducto.descripcion_novedad
            this.obtenerArchivosNovedades({ novedadId: this.novedadProducto.novedad_id })
        }
    }

    add(event: MatChipInputEvent): void { // Cambia el tipo aquí
        const value = (event.value || '').trim();
        if (value) {
            this.emails.push({value: value});
        }
        event.chipInput!.clear();
    }

    remove(email: Email): void {
        const index = this.emails.indexOf(email);

        if (index >= 0) {
            this.emails.splice(index, 1);
        }
    }

    validarDatos() {
        this.disableButton = (this.datos.observacion != '' && Object.entries(this.datos.novedadSelecionada).length > 0) ? false : true;
        return this.disableButton
    }

    async obtenerArchivosNovedades(obj) {
        const listarArchivosNovedadProducto = await this.OrdenesCompraService.listarArchivoNovedadProducto(obj)
        this.listarArchivosNovedadProducto = listarArchivosNovedadProducto.payload
        console.log(this.listarArchivosNovedadProducto)
        this.inicializarTablaArchivoNov()
        this.tabla.resizeTable(300)
    }

    inicializarTablaArchivoNov() {
        let columns: any = [
            { name: 'Archivo', prop: 'nombre_archivo', width: 300 },
            { name: 'Opciones', prop: 'opciones', width: 20 },
        ];
        this.columnas.cols = columns;
    }

    validaNovedadSeleccionada() {
        let vacio = Object.entries(this.datos.novedadSelecionada).length
        if (vacio > 0) {
            let novedadSeleccionada = this.datos.novedadSelecionada
            if (novedadSeleccionada['id'] == 1 && this.item != 0) {
                return true
            } else if (novedadSeleccionada['id'] == 7 && this.item != 0) {
                return true
            }
        } else {
            return false
        }
    }

    async descargarPDF(row) {
        console.log(row)
        // let tipo = '_blank'
        // let nombrePdf = this.listarArchivosNovedadProducto[0].nombre_archivo
        // let namePdf = '../../../../../assets/documents_uploaded/ocNovedades/' + nombrePdf
        // window.open(namePdf, tipo)

        var obj = {
            idArchivo: row.id
        }
        this.OrdenesCompraService.comunicacionesService.showLoader()

        try {
            const archivoBase64 = await this.OrdenesCompraService.traerPDFArchivo(obj)
            this.OrdenesCompraService.comunicacionesService.hideLoader()

            let base64String = archivoBase64.payload[0].pdf_base64;

            if (base64String.startsWith('data:application/pdf;base64,')) {
                base64String = base64String.replace('data:application/pdf;base64,', '');
            }

            const byteCharacters = atob(base64String);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: 'application/pdf' });

            const url = URL.createObjectURL(blob);
            window.open(url, '_blank');

            setTimeout(() => {
                URL.revokeObjectURL(url);
            }, 10000); // 10 segundos deberían ser suficientes para abrir el archivo
        } catch (error) {
            this._snackBar.open("Error al obtener o procesar el archivo PDF", "w")
            console.error('Error al obtener o procesar el archivo PDF:', error);
            this.OrdenesCompraService.comunicacionesService.hideLoader();
        }
    }

    async gestionarNovedades() {

        let novedad_id: any
        let productos: any[] = []

        if (this.item == 0) {
            productos = this.novedadProducto
            novedad_id = 0
        } else {
            productos.push(this.novedadProducto)
            if (this.novedadProducto.novedad_id == null) {
                novedad_id = 0
            } else {
                novedad_id = this.novedadProducto.novedad_id
            }
        }

        let obj = {
            ordenes_compras: {
                novedad_id: novedad_id,
                observacion_id: this.datos.novedadSelecionada['id'],
                descripcion: this.datos.observacion,
                descripcionEntrada: "",
                todosLosProductos: "",
                productos: productos
            }
        }
        const gestionarNovedades = await this.OrdenesCompraService.gestionarNovedades(obj)

        if (this._snackBar.valError(gestionarNovedades)) return;

        if (gestionarNovedades.error == false) {
            this.novedadId = gestionarNovedades.payload
            this._snackBar.open('Se creo la novedad correctamente ', 's')
            if (this.files != undefined && this.datos.novedadSelecionada['id'] == 1 || this.datos.novedadSelecionada['id'] == 7) {
                this.novedadId = this.novedadId[0]
                await this.cargarArchivo()
            }
        }
        this.dialogRef.close()
    }

    asignar(campo: string, $event, padre = undefined) {
        if (padre) {
            this[padre][campo] = $event;
        } else {
            this[campo] = $event;
        }
    }

    onChange(fileList: any) {
        let file;
        this.respuestaUpload = upload.fileList(fileList, 'pdf')

        if (this.respuestaUpload.valida == 1) {
            this.files = this.respuestaUpload.files;
            file = this.files[0];
            this.validarDatos();
        } else {
            this.files = this.respuestaUpload.files;
            this._snackBar.open("Solo se permiten archivos .pdf", 'w');
        }

    }

    convertirABase64(file: File): Promise<string> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
        });
    }

    // // Función para modificar y comprimir el PDF
    // async function comprimirYConvertirPDF(file: File): Promise<string> {
    //     // Leer el archivo PDF
    //     const arrayBuffer = await file.arrayBuffer();
    //     const pdfDoc = await PDFDocument.load(arrayBuffer);

    //     // Opcional: Modificar el PDF para reducir el tamaño
    //     // Por ejemplo, eliminar imágenes o ajustar la calidad de las imágenes

    //     // Convertir PDF a bytes
    //     const pdfBytes = await pdfDoc.save();

    //     // Convertir los bytes PDF a base64
    //     const base64Pdf = await convertirABase64(pdfBytes);

    //     return base64Pdf;
    // }


    async cargarArchivo() {

        if (!this.files || this.files.length === 0) {
            this._snackBar.open("No hay archivos para cargar", 'w');
            return;
        }

        const file = this.files[0];
        const archivoBase64File = await this.convertirABase64(file);

        let data = {
            pdfBase64: archivoBase64File,
            nombreArchivo: file.name,
            formato: '.pdf',
            novedadId: this.novedadId.novedad_id,
            rutaCargue: 'ocNovedades/'
        }

        this.cargarArchivoNovedades = await this.OrdenesCompraService.cargarArchivoNovedadesBase64(data)

        // if (this._snackBar.valError(this.cargarArchivoNovedades)) return;

        // if (this.cargarArchivoNovedades.error == false) {
        //     setTimeout(async () => {
        //         this._snackBar.open('Se cargo correctame el archivo ' + this.files[0].name, 's')
        //         await this.enviarCorreo()
        //     }, 3000);
        // }
    }

    async enviarCorreo() {

        const listarArchivoNovedadProducto = await this.OrdenesCompraService.listarArchivoNovedadProducto({ novedadId: this.novedadId.novedad_id })
        if (listarArchivoNovedadProducto) {

        }
        let novedadSeleccionada = this.datos.novedadSelecionada

        let archivosNovedades = listarArchivoNovedadProducto.payload[0]
        let asunto = 'Novedad creada para la OC #' + this.data.ordenCompraId
        let mensaje = `Se creo una novedad para la Orden de compra #${this.data.ordenCompraId} del producto ${this.novedadProducto.descripcion_producto}, novedad seleccionada: ${novedadSeleccionada['id']} - ${novedadSeleccionada['descripcion']} y descripcion de la novedad "${this.datos.observacion}". \n Se adjunta la carta cargada...`
        let ruta_archivo = './src/assets/documents_uploaded/ocNovedades/'

        if (this.emails.length > 1) {
            this.correos = this.emails[0].value
            for (let index = 1; index < this.emails.length; index++) {
                this.correos += "; " + this.emails[index].value
            }
        } else {
            this.correos = this.emails[0].value
        }

        let data = {
            to: this.correos,
            ruta_archivo: ruta_archivo + archivosNovedades.nombre_archivo,
            nombre_archivo: archivosNovedades.nombre_archivo,
            subject: asunto,
            mensaje: mensaje,
            emailContestar: ''
        }

        const enviarCorreo = await this.OrdenesCompraService.enviarCorreo(data)

        if (this._snackBar.valError(enviarCorreo)) return;

        if (enviarCorreo.error == false) {
            this._snackBar.open('Correo enviado correctamente ', 's')
        }

    }

    openConfirmDialog(pIndex): void {
        const dialogRef = this.dialog.open(DialogConfirmComponent, {
            panelClass: 'modal-xs'
        });
        dialogRef.componentInstance.fName = this.files[pIndex].name;
        dialogRef.componentInstance.fIndex = pIndex;
        dialogRef.afterClosed().subscribe(result => {
            if (result !== undefined) {
                this.deleteFromArray(result);
                this.disableButton = true;
            }
        });
    }

    deleteFromArray(index) {
        this.files.splice(index, 1);
    }

}

//Componente que muestra pantalla de confirmacion al eliminar un producto
@Component({
    selector: 'app-form-crear-orden-compra',
    templateUrl: './form-mensaje-alerta.html',
    styleUrls: ['./form-crear-orden-compra.component.scss']
})

export class mensajeAlerta implements OnInit {

    codigoProducto: any = ''
    mensajeAlerta: any = ''
    visibleButton: boolean = false
    buttonNo: any = ''
    rowIndex: any

    constructor(
        public dialogRef: MatDialogRef<mensajeAlerta>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private OrdenesCompraService: OrdenesCompraService,
        private _snackBar: SnackBarService,) { }

    ngOnInit() {
        this.codigoProducto = this.data.codigoProducto
        this.mensajeAlerta = this.data.mnsj
        this.rowIndex = this.data.rowIndex
        if (this.data.item == 3) {
            this.buttonNo = 'Cancelar'
        }
    }

    async eliminarNovedad(obj) {
        let data = {
            ordenCompraId: obj.ordenCompraId,
            codigoProducto: this.codigoProducto,
            novedadId: obj.novedadProducto[this.rowIndex].novedad_id
        }
        const eliminarNovedad = await this.OrdenesCompraService.eliminarNovedad(data)
        if (this._snackBar.valError(eliminarNovedad)) return;

        if (eliminarNovedad.error == false) {
            this._snackBar.open('Se elimino la novedad correctamente ', 's')
        }
    }

    async aceptClick(obj) {
        if (this.data.item == 3) {
            this.eliminarNovedad(this.data)
        }
        this.dialogRef.close(obj)
    }

}
