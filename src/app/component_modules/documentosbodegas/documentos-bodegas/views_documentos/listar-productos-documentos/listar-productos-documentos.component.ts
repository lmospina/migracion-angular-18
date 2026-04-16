import { Component, OnInit, Inject, ViewChild, QueryList, ContentChildren } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { ColumnMode, DataTableColumnDirective } from '@swimlane/ngx-datatable';
import Texto from 'src/app/helpers_g/texto';
import { ListarClientesDocumentosService } from 'src/app/services/bodegas/ListarClientesDocumentos/listar-clientes-documentos.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { E007Component } from '../e007/e007.component';
import { ListarSeleccionarLoteDocumentosComponent } from '../listar-seleccionar-lote-documentos/listar-seleccionar-lote-documentos.component';
import Tabla from 'src/app/helpers_g/tabla';
import { differenceInDays, format } from 'date-fns';
import { E003Service } from 'src/app/services/bodegas/E003/e003.service';
import { I003Service } from 'src/app/services/bodegas/I003/i003.service';

@Component({
    selector: 'app-listar-productos-documentos',
    templateUrl: './listar-productos-documentos.component.html',
    styleUrls: ['./listar-productos-documentos.component.scss']
})
export class ListarProductosDocumentosComponent implements OnInit {

    tipo_doc: string = '';


    producto: string = "";
    empresaId: any = JSON.parse(localStorage.getItem("usuario") || '{}').rol.empresa_id;
    listaTipoBusquedaProducto: any = [];
    tipobusquedaProducto: object = {};
    listProducto: any = [];
    selectedLote: any;
    loading: boolean = false;
    //---- lotes - debemos organizar esto
    listaLotes: any = [];
    tiposProducto: Array<any> = [
        { name: 'Todos', class: '_bg_primary', id: '0' },
        { name: 'Normales', class: '_bg_success', id: '1', cod: 'N' },
        { name: 'Alto Costo', class: '_bg_danger', id: '2', cod: 'A' },
        { name: 'Controlados', class: '_bg_info', id: '3', cod: 'C' },
        { name: 'Insumos', class: '_bg_warning', id: '4', cod: 'I' },
        { name: 'Neveras', class: '_bg_secondary', id: '5', cod: 'Ne' },
        { name: 'Nutricional', class: '_bg_info', id: '8', cod: 'Nu' },
        { name: 'Gerencia', class: '_bg_info', id: '9', cod: 'Ge' },
    ];
    tipoProducto: string = '';
    opcionesJustificacionBodega: Array<any> = [
        { value: 'A-TROCADO', label: 'A-TROCADO' },
        { value: 'B-FACTURA NO INGRESADA', label: 'B-FACTURA NO INGRESADA' },
        { value: 'C-DOBLE INGRESO', label: 'C-DOBLE INGRESO' },
        { value: 'D-ERROR EN INGRESO', label: 'D-ERROR EN INGRESO' },
        { value: 'E-NOVEDAD EN DESPACHO', label: 'E-NOVEDAD EN DESPACHO' },
        { value: 'F-DEVOLUCION NO INGRESADA', label: 'F-DEVOLUCION NO INGRESADA' },
        { value: 'G-PRODUCTO EN CUARENTENA', label: 'G-PRODUCTO EN CUARENTENA' },
        { value: 'H-TABLETEADO', label: 'H-TABLETEADO' },
        { value: 'I-SOBRANTE EN SELECTIVO', label: 'I-SOBRANTE EN SELECTIVO' },
        { value: 'J-FALTANTE EN SELECTIVO', label: 'J-FALTANTE EN SELECTIVO' },
        { value: 'K-VENCIMIENTO', label: 'J-VENCIMIENTO' },
        { value: 'L-AVERIA', label: 'J-AVERIA' },
        // Agrega más opciones según sea necesario
    ];

    opcionesJustificacionFarmacia: Array<any> = [
        { value: 'A-TROCADO POR DIGITACION', label: 'A-TROCADO POR DIGITACION' },
        { value: 'B-TROCADO POR DISPENSACION', label: 'B-TROCADO POR DISPENSACION' },
        { value: 'C-DOBLE INGRESO', label: 'C-DOBLE INGRESO' },
        { value: 'D-NOVEDAD EN RECEPCION DE PEDIDOS', label: 'D-NOVEDAD EN RECEPCION DE PEDIDOS' },
        { value: 'E-DISPENSACION NO FACTURADO', label: 'E-DISPENSACION NO FACTURADO' },
        { value: 'F-FACTURA NO DISPENSADA', label: 'F-FACTURA NO DISPENSADA' },
        { value: 'G-DEVOLUCION NO INGRESADA', label: 'G-DEVOLUCION NO INGRESADA' },
        { value: 'H-TRASLADO NO LEGALIZADO', label: 'H-TRASLADO NO LEGALIZADO' },
        { value: 'V1-BAJAROTACION', label: 'V1-BAJAROTACION' },
        { value: 'V2-RECIBO PROXIMO A VENCERSE', label: 'V2-RECIBO PROXIMO A VENCERSE' },
        { value: 'V3-RECIBO VENCIDO', label: 'V3-RECIBO VENCIDO' },
        { value: 'V4-NO REPORTADO O IDENTIFICADO', label: 'V4-NO REPORTADO O IDENTIFICADO' },
        { value: 'A1-MANIPULACION AL DISPENSAR', label: 'A1-MANIPULACION AL DISPENSAR' },
        { value: 'A2-MANIPULACION AL ALMACENAR O SURTIR ', label: 'A2-MANIPULACION AL ALMACENAR O SURTIR' },
        { value: 'A3-RECIBIDO AVERIADO', label: 'A3-RECIBIDO AVERIADO' },
        // Agrega más opciones según sea necesario
    ];

    opcionesJustificacion: Array<any> = []

    constructor(
        private ListarClientesDocumentosService: ListarClientesDocumentosService,
        private E003Service: E003Service,
        private I003Service: I003Service,
        private dialogRef: MatDialogRef<ListarProductosDocumentosComponent>,
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private texto: Texto,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
    ) { }

    /**
     * selecciona el tipo filtro con el cual se va a buscar el prducto
     * @param event : array {descripcion, value}
     */
    seleccionarTipoFiltro(event) {
        this.tipobusquedaProducto = event;
        console.log("tipobusquedaProducto >>> ", this.tipobusquedaProducto);

    }

    /**
     * metodo que busca el producto e inicializa la tala de producto
     * @param tipobusquedaProducto: string - tipo busqueda (nombree - codito, etc)
     * @param filtroBusqueda: string - valor a ser buscado
     */
    async buscarProducto(event) {
        this.loading = true;
        var obj = {
            tipo_doc: this.data.tipo_doc,
            tipobusqueda: this.tipobusquedaProducto['value'],
            filtroBusqueda: this.producto
        }

        let listar_Pedidos = await this.ListarClientesDocumentosService.get('listarProductosBodegas', obj);
        // let listar_Pedidos = await this.ListarClientesDocumentosService.listarProductos(obj);
        console.log("listar_Pedidos >>>> ", listar_Pedidos);
        this.loading = false;
        if (this._snackBar.valError(listar_Pedidos)) return;
        this.listProducto = listar_Pedidos.payload;
        this.inicializarTabla('productos');


    }

    /**
     * metodo que lista los tipo filtro para buscar productos
     */
    async tiposBusquedaProducto() {
        this.listaTipoBusquedaProducto = await this.ListarClientesDocumentosService.tiposBusquedaProductos();
        this.tipobusquedaProducto = this.listaTipoBusquedaProducto[0];

    }

    asignarOpcionesJustificacion() {
        if (this.empresaId === 'FD' || this.empresaId === 'FC') {
            this.opcionesJustificacion = this.opcionesJustificacionFarmacia;
        } else if (this.empresaId === '03' || this.empresaId === 'EC') {
            this.opcionesJustificacion = this.opcionesJustificacionBodega;
        } else {
            this.opcionesJustificacion = [];
        }
    }


    // ----------------------------------------------------------------------------------------------------------
    // --------------------------------------  METODO DE LISTA EXPANDIBLE  --------------------------------------
    // ----------------------------------------------------------------------------------------------------------
    @ContentChildren(DataTableColumnDirective) columnDirectives: QueryList<DataTableColumnDirective>;
    @ViewChild('myTable_', { static: true }) table: any;

    toggleExpandRow(row) {
        if (this.selectedLote == row) {
            this.table.rowDetail.collapseAllRows();
            this.selectedLote = null;
        } else {
            this.selectedLote = row;
            this.listarLotes(row);
            console.log('Toggled Expand Row!', row);
            this.table.rowDetail.collapseAllRows();
            this.table.rowDetail.toggleExpandRow(row);
        }
    }

    onDetailToggle(event) {
        console.log('Detail Toggled---------------', event);
    }

    /**
     * metodo que lista los lotes de los productos
     * @param producto array{ cantidad_disponible, codigo_producto, costo, descripcion, existencia, tipo_producto_id }
     */
    async listarLotes(producto) {
        console.log(producto);

        var obj = {
            codigo: producto.codigo_producto
        }
        this.listaLotes = await this.ListarClientesDocumentosService.listarLotes(obj);
        console.log("listaLotes >>>>>>>>>>>>>>>>>>>>>>>> ", this.listaLotes);
        this.data.producto = producto;

        this.inicializarTabla('lotes')
    }

    /**
     * guarda el lote ne el temporal del documento
     * en caso de que sea el primer lote, crea el temporal
     * @param lote
     */
    async seleccionarLote(lote) {
        console.log("veamos el lote >>>> ", lote);

        if (lote.Cantidad == null) {
            this._snackBar.open(`la cantidad esta vacia.`, 'e');

        } else if (lote.Cantidad > lote.existencia_actual) {
            this._snackBar.open(`La cantidad no puede ser mayor a la existencia`, 'e');
        } else if (lote.Cantidad <= 0) {
            this._snackBar.open(`La cantidad no puede ser menor a 0`, 'e');

        } else {

            if (this.data.doc_tmp_id === "" || this.data.doc_tmp_id === "00000") {
                var obj = {
                    tipo_id_tercero: this.data.tercero.tipo_id_tercero,
                    tercero_id: this.data.tercero.tercero_id,
                    observacion: this.data.observacion,
                    concepto_egreso_id: this.data.tipoEngreso.concepto_egreso_id,
                    bodegas_doc_id: this.data.bodegas_doc_id
                }

                console.log("obj en seleccionarLote >> ", obj);
                var newDocumento = null;
                newDocumento = await this.ListarClientesDocumentosService.newDocTemporal(obj)
                console.log("newDocumento >>>>>>>>> ", newDocumento);

                if (newDocumento && Object.keys(newDocumento).length > 0) {
                    this.data.doc_tmp_id = newDocumento.payload.movimiento_temporal_id;
                    this.guardarProductoTmp(lote);
                }
                // this.dialogRef.close(newDocumento);

            } else {

                this.guardarProductoTmp(lote);
            }
        }

    }

    async seleccionar_producto_I007(producto) {
        console.log("producto >>> ", producto);

        console.log("this.validarCampos(producto) >>>>>>>>>>>> ", this.validarCampos(producto));
        var validarCampos = this.validarCampos(producto);
        if (validarCampos.continuar == true) {
            this._snackBar.open(validarCampos.msg, "e");
            return;
        } else if (producto.cantidad <= 0) {
            this._snackBar.open("la cantidad no puede ser menor o igual a 0", "e");
            return;
        }

        if (this.data.doc_tmp_id === "" || this.data.doc_tmp_id === "00000") {
            var obj = {
                tipo_id_tercero: this.data.tercero.tipo_id_tercero,
                tercero_id: this.data.tercero.tercero_id,
                observacion: this.data.observacion,
                prestamo: this.data.prestamo.tipo_prestamo_id,
                bodegas_doc_id: this.data.bodegas_doc_id
            }
            let newDocTemporal = await this.ListarClientesDocumentosService.post('newDocTemporal', obj, 'I007');
            console.log("newDocTemporal >>>> ", newDocTemporal);
            if (this._snackBar.valError(newDocTemporal)) return;
            this.data.doc_tmp_id = newDocTemporal.payload
            console.log("this.data.doc_tmp_id >>>>>> ", this.data.doc_tmp_id);
            console.log("newDocTemporal.payload >>>>>> ", newDocTemporal.payload);

        }

        producto['doc_tmp_id'] = this.data.doc_tmp_id;
        producto['esBonificado'] = this.data.esBonificado;

        console.log("veamos el producto >> ", producto);
        let agregarItem = await this.ListarClientesDocumentosService.post('agregarItem', producto, 'I007');
        console.log("agregarItem >>>> ", agregarItem);
        if (this._snackBar.valError(agregarItem)) return;
        this._snackBar.open(`El producto ${producto.codigo_producto} se registro exitosamente.`, 's');
    }

    async seleccionar_producto_E009(producto) {

        if (this.tipoProducto != '' && this.tipoProducto != producto.tipo_producto_id) {
            var nomreTipoProducto = this.tabla.obtenerTipoProdcucto(this.tipoProducto);
            this._snackBar.open(`DEBE SELECCIONAR PRODUCTOS DEL TIPO ${nomreTipoProducto.name}`, 'w');
            return;
        } else if (producto.cantidad <= 0) {

            this._snackBar.open(`La cantidad no debe ser menor o igual a 0`, 'w');
            return;

        }

        producto['doc_tmp_id'] = this.data.doc_tmp_id
        producto['total_costo'] = producto.cantidad * producto.costo;
        let agregarItem = await this.ListarClientesDocumentosService.post('agregarItem', producto, 'E009');
        if (this._snackBar.valError(agregarItem)) return;
        this.tipoProducto = (this.tipoProducto == '') ? producto.tipo_producto_id : this.tipoProducto;
        this._snackBar.open(`producto agregado correctamente`, 's');

    }

    async seleccionar_producto_E017(producto) {

        var validaccion = this.validarCampos(producto);

        if (producto.cantidad <= 0) {
            this._snackBar.open(`la cantidad no puede ser igual menor a 0`, 'w');
            return;
        } else if (validaccion.continuar) {
            this._snackBar.open(validaccion.msg, 'w');
            return;
        } else if (producto.cantidad > producto.existencia) {
            this._snackBar.open(`la cantidad no puede ser mayor a la existecia`, 'w');
            return;
        }

        if (this.data.doc_tmp_id === "" || this.data.doc_tmp_id === "00000") {
            var obj_new_cod = {

                bodega_seleccionada: this.data.tercero,
                observacion: this.data.observacion,
                bodegas_doc_id: this.data.bodegas_doc_id
            }

            let newDocTemporal = await this.ListarClientesDocumentosService.post('newDocTemporal', obj_new_cod, 'E017');
            if (this._snackBar.valError(newDocTemporal)) return;
            this.data.doc_tmp_id = newDocTemporal.payload
        }

        var obj = {
            ...producto,
            doc_tmp_id: this.data.doc_tmp_id,
            total_costo: producto.cantidad * producto.costo
        }

        let agregarItem = await this.ListarClientesDocumentosService.post('agregarItem', obj, 'E017');
        if (this._snackBar.valError(agregarItem)) return;
        this._snackBar.open(`producto agregado correctamente`, 's');


    }

    validacionProductoAjuste(producto, tipoDoc) {
        var validacion = {
            continuar: false,
            msg: ''
        }

        if (tipoDoc == 'E') {
            if (
                !('cantidad' in producto && producto.cantidad != null && producto.cantidad != undefined) ||
                !('justificacion' in producto && producto.justificacion != null && producto.justificacion != undefined && producto.justificacion != "")
            ) {
                validacion = {
                    continuar: true,
                    msg: 'Por favor verifique que todos los campos esten diligenciados'
                }
            }

            return validacion;
        } else if (tipoDoc == 'I') {
            if (
                !('cantidad' in producto && producto.cantidad != null && producto.cantidad != undefined) ||
                !('justificacion' in producto && producto.justificacion != null && producto.justificacion != undefined && producto.justificacion != "") ||
                !('lote' in producto && producto.lote != null && producto.lote != undefined && producto.lote != "") ||
                !('fecha_vencimiento' in producto && producto.fecha_vencimiento != null && producto.fecha_vencimiento != undefined && producto.fecha_vencimiento != "")
            ) {
                validacion = {
                    continuar: true,
                    msg: 'Por favor verifique que todos los campos esten diligenciados'
                }
            }

            return validacion;
        }

    }

    async seleccionar_producto_E003(producto) {
        console.log(producto)

        var validacion = this.validacionProductoAjuste(producto, 'E');

        if (producto.cantidad <= 0) {
            this._snackBar.open(`La cantidad no puede ser igual menor a 0`, 'w');
            return;
        } else if (validacion.continuar) {
            this._snackBar.open(validacion.msg, 'w');
            return;
        } else if (producto.cantidad > producto.existencia) {
            this._snackBar.open(`La cantidad no puede ser mayor a la existecia del producto`, 'w');
            return;
        }

        if (this.data.doc_tmp_id === "" || this.data.doc_tmp_id === "00000") {
            var obj_new_cod = {
                coordinadorAuxiliar: this.data.valueCoordinadorAuxiliar,
                observacion: this.data.observacion,
                controlInterno: this.data.valueControlInterno,
                fechaSelectivo: this.data.fechaSelectivo,
                bodegas_doc_id: this.data.bodegas_doc_id
            }

            let newDocTemporal = await this.ListarClientesDocumentosService.post('newDocTemporal', obj_new_cod, 'E003');
            if (this._snackBar.valError(newDocTemporal)) return;
            this.data.doc_tmp_id = newDocTemporal.payload
            console.log(this.data.doc_tmp_id)
        }

        var obj = {
            ...producto,
            bodegas_doc_id: this.data.bodegas_doc_id,
            doc_tmp_id: this.data.doc_tmp_id,
            total_costo: producto.cantidad * Number(producto.costo),
            fecha_vencimiento: this.formatearFecha(producto.fecha_vencimiento)
        }

        let agregarItem = await this.ListarClientesDocumentosService.post('agregarItem', obj, 'E003');
        if (this._snackBar.valError(agregarItem)) return;
        this._snackBar.open(`producto agregado correctamente`, 's');

        var autorizadoCI = this.data.autorizaciones.usuario_control_interno

        if (autorizadoCI != null) {
            obj = {
                doc_tmp_id: this.data.doc_tmp_id
            }
            let eliminarAutorizacionCI = await this.E003Service.put('eliminarAutorizacionCI', obj, this.data.doc_tmp_id);

            if (eliminarAutorizacionCI.payload) {
                this._snackBar.open("Se ha eliminado la autorización por control interno para este documento", "w")
            } else return

        }

        this.onClose()

    }

    async seleccionar_producto_I003(producto) {
        console.log(producto)

        var validacion = this.validacionProductoAjuste(producto, 'I');

        if (producto.cantidad <= 0) {
            this._snackBar.open(`La cantidad no puede ser igual menor a 0`, 'w');
            return;
        } else if (validacion.continuar) {
            this._snackBar.open(validacion.msg, 'w');
            return;
        }

        if (this.data.doc_tmp_id === "" || this.data.doc_tmp_id === "00000") {
            var obj_new_cod = {
                coordinadorAuxiliar: this.data.valueCoordinadorAuxiliar,
                observacion: this.data.observacion,
                controlInterno: this.data.valueControlInterno,
                fechaSelectivo: this.data.fechaSelectivo,
                bodegas_doc_id: this.data.bodegas_doc_id
            }

            let newDocTemporal = await this.ListarClientesDocumentosService.post('newDocTemporal', obj_new_cod, 'I003');
            if (this._snackBar.valError(newDocTemporal)) return;
            this.data.doc_tmp_id = newDocTemporal.payload
            console.log(this.data)
        }

        var obj = {
            ...producto,
            bodegas_doc_id: this.data.bodegas_doc_id,
            doc_tmp_id: this.data.doc_tmp_id,
            total_costo: producto.cantidad * Number(producto.costo),
            fecha_vencimiento: this.formatearFecha(producto.fecha_vencimiento)
        }

        console.log(obj)

        let agregarItem = await this.ListarClientesDocumentosService.post('agregarItem', obj, 'I003');
        if (this._snackBar.valError(agregarItem)) return;
        this._snackBar.open(`producto agregado correctamente`, 's');

        var autorizadoCI = this.data.autorizaciones.usuario_control_interno

        if (autorizadoCI != null) {
            obj = {
                doc_tmp_id: this.data.doc_tmp_id
            }
            let eliminarAutorizacionCI = await this.I003Service.put('eliminarAutorizacionCI', obj, this.data.doc_tmp_id);

            if (eliminarAutorizacionCI.payload) {
                this._snackBar.open("Se ha eliminado la autorización por control interno para este documento", "w")
            } else return

        }

        this.onClose()

    }


    validarCampos(producto) {

        var validacion = {
            continuar: false,
            msg: ''
        }

        var fechaActual = new Date();
        var fecha_vencimiento = new Date(producto.fecha_vencimiento);
        var diferenciaDeDias = differenceInDays(fecha_vencimiento, fechaActual);
        if (
            !('cantidad' in producto && producto.cantidad != null && producto.cantidad != undefined) ||
            !('fecha_vencimiento' in producto && producto.fecha_vencimiento != null && producto.fecha_vencimiento != undefined) ||
            !('lote' in producto && producto.lote != null && producto.lote != undefined)
        ) {
            validacion = {
                continuar: true,
                msg: 'Por favor verifique que todos los campos esten diligenciados'
            }
        }
        else if (diferenciaDeDias <= 0) {
            validacion = {
                continuar: true,
                msg: 'No se permite trasladar productos vencidos.'
            }
        }

        return validacion;
    }
    /**
     *
     * @param lote guarda el producto el el temporal
     */
    async guardarProductoTmp(lote) {
        var obj = {
            doc_tmp_id: this.data.doc_tmp_id,
            codigo_producto: this.data.producto.codigo_producto,
            total_costo: (lote.Cantidad * parseFloat(this.data.producto.costo)),
            disponible: parseFloat(this.data.producto.cantidad_disponible),
            lote: JSON.stringify(lote)
        }
        console.log("guardarProductoTmp obj >>> ", obj);


        var agregarItem = await this.ListarClientesDocumentosService.agregarItem(obj)
        if (agregarItem.error) {
            this._snackBar.open(agregarItem.payload.msg, 'e');
        } else {
            this._snackBar.open(agregarItem.payload.msg, 's');
        }
    }

    /**
     * retorna la clase de acuerdo al tipo del producto
     * @param id
     * @returns
     */
    obtenerTipoProdcucto(id) {
        return this.tiposProducto.find((item) => item.id == id);
    }

    /**
     * Formatea a fecha a estructura: yyy-mm-dd
     * @param fecha
     * @returns
     */

    formatearFecha(fecha) {
        const date = new Date(fecha);
        const day = String(date.getUTCDate()).padStart(2, '0');
        const month = String(date.getUTCMonth() + 1).padStart(2, '0');
        const year = date.getUTCFullYear();
        console.log()
        return `${year}-${month}-${day}`;
    }

    // ----------------------------------------------------------------------------------------------------------

    /**
     * cierra el modal y retorna el di del temporal
     */
    onClose() {
        if (this.tipo_doc == 'E009') {
            this.dialogRef.close(this.tipoProducto);
        } else {
            this.dialogRef.close(this.data.doc_tmp_id);
        }
    }


    ngOnInit(): void {
        console.log(this.data)
        this.tipo_doc = this.data.tipo_doc;
        this.tiposBusquedaProducto()
        console.log("data en listarProductosBodegas>>> ", this.data);
        this.tipoProducto = (this.tipo_doc == 'E009') ? this.data.tipoProducto : null;
        this.asignarOpcionesJustificacion();

    }

    getFechaVencimientoClass(fecha: string): string {
        const fechaActual = new Date();
        const fechaVencimiento = new Date(fecha);
        const proximos18Meses = new Date();
        proximos18Meses.setMonth(proximos18Meses.getMonth() + 18);

        if (fechaVencimiento < fechaActual) {
            return 'vencido';
        } else if (fechaVencimiento >= fechaActual && fechaVencimiento <= proximos18Meses) {
            return 'proximo-vencerse';
        } else {
            return '';
        }
    }

    /********************** INICIA CODIGO TABLA **********************/

    columnasProdutos: any = { ...this.tabla.columnas };
    columnasLotes: any = { ...this.tabla.columnas };

    inicializarTabla(tabla = null) {

        if (this.tipo_doc == 'E007') {
            if (tabla == 'productos') {
                console.log("productos>>>>>>>>>>>>>>>>>>>>>>>>>>");

                let columnsProdutos: any = [
                    { name: 'Codigo Producto', prop: 'codigo_producto', width: 225 },
                    { name: 'Descripcion', prop: 'descripcion', width: 450 },
                    { name: 'Existencia', prop: 'existencia', width: 150 },
                    { name: 'Cantidad Disponible', prop: 'cantidad_disponible', width: 225 },
                    { name: 'Opcion', prop: 'dft_action', width: 150 },
                ];
                this.columnasProdutos.cols = columnsProdutos;
            } else {
                console.log("LOTES>>>>>>>>>>>>>>>>>>>>>>>>>>");

                let columnsLotes: any = [
                    { name: 'lote', prop: 'lote', width: 225 },
                    { name: 'Fecha Vencimiento', prop: 'fecha_v', width: 250 },
                    { name: 'Existencias', prop: 'existencia_actual', width: 250 },
                    { name: 'Cantidad', prop: null, width: 225 },
                    { name: 'Opcion', prop: 'dft_action', width: 250 },
                ];
                this.columnasLotes.cols = columnsLotes;
            }
        } else if (this.tipo_doc == 'I007') {
            let columnsProdutos: any = [
                { name: 'Codigo', prop: 'codigo_producto', width: 250 },
                { name: 'Descripcion', prop: 'descripcion', width: 475 },
                { name: 'Costo', prop: 'costo', width: 225 },
                { name: 'Cantidad', width: 200 },
                { name: 'Fecha. Vencimiento', width: 225 },
                { name: 'Lote', width: 200 },
                { name: 'Opcion', prop: 'dft_action', width: 100 },

            ];
            this.columnasProdutos.cols = columnsProdutos;
        } else if (this.tipo_doc == 'E009') {
            let columnsProdutos: any = [
                { name: 'Codigo', prop: 'codigo_producto', width: 250 },
                { name: 'Descripcion', prop: 'descripcion', width: 475 },
                { name: 'Molecula', prop: 'subClase', width: 225 },
                { name: 'Existencias', prop: 'existencia', width: 200 },
                { name: 'Cantidad', prop: '', width: 225 },
                { name: 'Fecha. Vencimiento', prop: 'fecha_vencimiento', width: 200 },
                { name: 'Lote', prop: 'lote', width: 200 },
                { name: 'Opcion', prop: 'dft_action', width: 100 },

            ];
            this.columnasProdutos.cols = columnsProdutos;
        } else if (this.tipo_doc == 'E017') {
            let columnsProdutos: any = [
                { name: 'Codigo', prop: 'codigo_producto', width: 250 },
                { name: 'Descripcion', prop: 'descripcion', width: 475 },
                { name: 'Existencias', prop: 'existencia', width: 225 },
                { name: 'Cantidad', prop: '', width: 200 },
                { name: 'Fecha. Vencimiento', prop: 'fecha_vencimiento', width: 225 },
                { name: 'Lote', prop: 'lote', width: 200 },
                { name: 'Opcion', prop: 'lote', width: 200 },

            ];
            this.columnasProdutos.cols = columnsProdutos;
        } else if (this.tipo_doc == 'E003') {
            if (tabla == 'productos') {
                console.log("productos>>>>>>>>>>>>>>>>>>>>>>>>>>");
                let columnsProdutos: any = [
                    { name: 'Codigo Producto', prop: 'codigo_producto', width: 225 },
                    { name: 'Descripcion', prop: 'descripcion', width: 450 },
                    { name: 'Existencia', prop: 'existencia', width: 155 },
                    { name: 'Lote', prop: 'lote', width: 150 },
                    { name: 'Fecha.Vencimiento', prop: 'fecha_vencimiento', width: 225 },
                    { name: 'Costo', prop: 'costo', width: 150 },
                    { name: 'Cantidad', prop: '', width: 150 },
                    { name: 'Justificacion', prop: '', width: 445 },
                    { name: 'Sl', prop: 'dft_action', width: 95 },
                ];
                this.columnasProdutos.cols = columnsProdutos;
            }
        } else if (this.tipo_doc == 'I003') {
            if (tabla == 'productos') {
                console.log("productos>>>>>>>>>>>>>>>>>>>>>>>>>>");
                let columnsProdutos: any = [
                    { name: 'Codigo Producto', prop: 'codigo_producto', width: 225 },
                    { name: 'Descripcion', prop: 'descripcion', width: 450 },
                    { name: 'Existencia', prop: 'existencia', width: 155 },
                    { name: 'Costo', prop: 'costo', width: 150 },
                    { name: 'Lote', prop: '', width: 150 },
                    { name: 'Fecha.Vencimiento', prop: '', width: 225 },
                    { name: 'Cantidad', prop: '', width: 150 },
                    { name: 'Justificacion', prop: '', width: 445 },
                    { name: 'Sl', prop: 'dft_action', width: 95 },
                ];
                this.columnasProdutos.cols = columnsProdutos;
            }
        }
    }

    administrarVisibilidad(administrarColumnas) {
        administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
        administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
        this.tabla.resizeTable(100);
    }
    getRowClass = (row) => {
        return {
            'selected-row': this.selectedLote === row
        };
    }

}


