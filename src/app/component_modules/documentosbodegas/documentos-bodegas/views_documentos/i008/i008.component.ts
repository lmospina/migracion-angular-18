import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import { Router } from "@angular/router";
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import Tabla from 'src/app/helpers_g/tabla';
import { I008Service } from 'src/app/services/bodegas/I008/i008.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { global } from 'src/app/helpers_g/global';

@Component({
    selector: 'app-i008',
    templateUrl: './i008.component.html',
    styleUrls: ['./i008.component.scss']
})
export class I008Component implements OnInit {

    // -------------------------- Variables + Constructor -------------------------- \\

    data: any
    doc_tmp_id: string = "00000"
    observacion: string = "";
    esTemporal: boolean = false;
    bodegas_doc_id: any = 0;

    listaDocumentos: any = []
    listaProductos: any = [];
    listaProductosValidados: any = [];
    documento: any = {};
    procesandoProducto: boolean = false;
    config = { ctrl: this };

    _global: any = global

    constructor(
        private router: Router,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
        private service: I008Service,
        public dialog: MatDialog,
    ) { this.data = this.router.getCurrentNavigation().extras.state; }

    /**
  * Metodo encargado de buscar la lista de documentos a seleccionar
  * @param termino_busqueda termino de busqueda
  */
    async buscarDocumentos() {
        let listaDocumentos = await this.service.get('listarTraslados', {});

        if (this._snackBar.valError(listaDocumentos)) return;
        this.listaDocumentos = listaDocumentos.payload;
    }

    /**
  * Metodo encargado de buscar los productos del documento
  * @param traslado informacion del trasaldo seleccionado
  */
    async buscarProductosTraslado(traslado) {
        let obj = {
            numero: traslado.numero,
            prefijo: traslado.prefijo
        }
        let listaProductos = await this.service.get('listarProductosTraslados', obj);

        if (this._snackBar.valError(listaProductos)) return;
        this.listaProductos = listaProductos.payload;
        this.documento = traslado;
        this.inicializarTablaProductos()
    }

    /**
  * Metodo encargado de buscar los productos validados
  * @param traslado informacion del trasaldo seleccionado
  */
    async buscarProductosValidados(numero_doc) {
        let obj = {
            numero_doc: numero_doc
        }
        let listaProductos = await this.service.get('listarProductosValidados', obj);

        if (this._snackBar.valError(listaProductos)) return;
        this.listaProductosValidados = listaProductos.payload;
        this.inicializarTablaProductosValidados()
    }

    async eliminarProducto(producto) {
        let obj = {
            item_id: producto.item_id,
            item_id_compras: producto.item_id_compras,
            cantidad: producto.cantidad,
            docTmpId: this.doc_tmp_id,
        };

        let eliminarProducto = await this.service.post('eliminarItem', obj)
        if (this._snackBar.valError(eliminarProducto)) return;
        this._snackBar.open(eliminarProducto.payload.msg, "s")
        this.buscarProductosTraslado(this.documento)
        this.buscarProductosValidados(this.doc_tmp_id)
    }

    onChangeCantidadIngresar(row: any, col: any, value: any) {
        let val = Number(value);

        if (isNaN(val) || val < 0) {
            val = 0;
        }

        if (val > row.cantidad) {
            val = row.cantidad;
        }

        row[col.prop] = val;
    }

    async guardarNuevoTemporal(producto) {
        console.log('OBJETO DE DOCUMENTO', this.documento)
        let obj = {
            prefijo_documento_seleccionado: this.documento.prefijo,
            numero_documento_seleccionado: this.documento.numero,
            bodega_doc_id: this.bodegas_doc_id,
            observacion: this.observacion,
            empresaEnvia: this.documento.empresa_id
        }

        let temporal_id = await this.service.post('nuevoDocTemporal', obj)
        if (this._snackBar.valError(temporal_id)) return

        this.doc_tmp_id = temporal_id.payload
        await this.guardarProductoTemporal(producto)

    }

    async guardarProductoTemporal(producto) {
        let obj = {
            codProducto: producto.codigo_producto,
            cantidad: producto.cantidad,
            cantidad_enviada: producto.cantidad,
            lote: producto.lote,
            fechaVencimiento: producto.fecha_vencimiento,
            item_id: producto.movimiento_id,
            total_costo: producto.total_costo,
            docTmpId: this.doc_tmp_id
        }

        let guardarProductTmp = await this.service.post('agregarItem', obj)
        if (this._snackBar.valError(guardarProductTmp)) return;
        this._snackBar.open(guardarProductTmp.payload.msg, "s")
        this.esTemporal = true
        this.buscarProductosTraslado(this.documento)
        this.buscarProductosValidados(this.doc_tmp_id)
    }

    async validarProducto(producto) {

        if (this.procesandoProducto) return;

        if (!this.observacion || this.observacion === '') {
            this._snackBar.open("Por favor ingrese una observación.", "w");
            return;
        }

        this.procesandoProducto = true;

        try {

            if (this.doc_tmp_id == "00000" || this.doc_tmp_id == "") {
                await this.guardarNuevoTemporal(producto);
            } else {
                await this.guardarProductoTemporal(producto);
            }

        } finally {
            this.procesandoProducto = false;
        }
    }


    async crearDocumento() {
        if (this.listaProductos.length > 0) {
            this._snackBar.open("Se debe dar ingreso a todos los productos despachados.", "w")
            return
        }

        var obj = {
            prefijo_despacho: this.documento.prefijo,
            numero_despacho: this.documento.numero,
            empresa_origen: this.documento.empresa_id,
            docTmpId: this.doc_tmp_id,
            docTempId: this.doc_tmp_id,
            sw_estado: 1,
        }
        this.service.csSrvc.showLoader();
        let documento = await this.service.post('crearDocumento', obj)
        this.service.csSrvc.hideLoader();
        if (this._snackBar.valError(documento)) return;
        this._snackBar.open(documento.payload.msg, "s")

        var response_html = documento.payload.namePdf.replace('.pdf', '.html')
        let namePdf = '../../../../assets/documents_generated/generals/' + response_html
        window.open(namePdf, '_blank')
        this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
    };

    async buscarTrasladoPorDocumento(doc_tmp_id) {
        let obj = {
            doc_tmp_id: doc_tmp_id
        }

        let traslado = await this.service.get('consultarTrasladoPorDocumento', obj)
        if (this._snackBar.valError(traslado)) return;
        this.documento = this.listaDocumentos.find(
            x => x.numero == traslado.payload[0].numero
        );

        this.buscarProductosTraslado(traslado.payload[0])
        this.buscarProductosValidados(this.doc_tmp_id)
    }

    limpiarVariables() {
        this.doc_tmp_id = "00000"
        this.observacion = "";
        this.esTemporal = false;
        this.listaProductos = [];
        this.listaProductosValidados = [];
        this.documento = {};
        this.inicializarTablaProductosValidados()
        this.inicializarTablaProductos()

    }


    async eliminarDocTemporal() {
        //ABRIR MODAL DE CONFIRMACION PARA ELIINAR EL DOCUMENTO

        let obj = {
            listado: this.listaProductosValidados,
            docTmpId: this.doc_tmp_id,
        }

        let eliminarDocTmp = await this.service.post('eliminarDocTmp', obj)
        if (this._snackBar.valError(eliminarDocTmp)) return;
        this._snackBar.open(eliminarDocTmp.payload.msg, "s")
        this.limpiarVariables()

    }

    async ngOnInit(): Promise<void> {
        console.log("this.data in I008 >>> ", this.data);
        this.esTemporal = this.data.esTemporal ? this.data.esTemporal : this.esTemporal
        this.bodegas_doc_id = this.data.bodegas_doc_id
        this.doc_tmp_id = (this.data.doc_tmp_id != null && this.data.doc_tmp_id != "") ? this.data.doc_tmp_id : this.doc_tmp_id;
        this.buscarDocumentos()
        if (this.data.doc_tmp_id != null && this.data.doc_tmp_id != "") {
            this.doc_tmp_id = this.data.doc_tmp_id
            this.observacion = this.data.observacion
            this.esTemporal = true
            this.buscarTrasladoPorDocumento(this.data.doc_tmp_id)
        }

    }

    // ----------------------------------------------------------------------------------------------------------
    // --------------------------------------  TABLA  --------------------------------------
    // ----------------------------------------------------------------------------------------------------------


    columnsProductos: any = { ...this.tabla.columnas };
    columnsProductosValidados: any = { ...this.tabla.columnas };

    inicializarTablaProductos() {
        let width = 150;
        let columns: any = [
            { name: 'Codigo', prop: 'codigo_producto', width: 120 },
            { name: 'Descripcion', prop: 'descripcion', width: 800 },
            { name: 'Cantidad', prop: 'cantidad', width: 100 },
            { name: 'Lote', prop: 'lote', width: 100 },
            { name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 150 },
            // { name: 'Cantidad Ingresar', prop: '', width: 150 },
            { name: 'Validar', prop: 'dft_action', width: 150 },
        ];
        this.columnsProductos.cols = columns;
    }

    inicializarTablaProductosValidados() {
        let width = 150;
        let columns: any = [
            { name: 'Codigo', prop: 'codigo_producto', width: 120 },
            { name: 'Descripcion', prop: 'descripcion', width: 800 },
            { name: 'Cantidad', prop: 'cantidad', width: 100 },
            { name: 'Lote', prop: 'lote', width: 100 },
            { name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', width: 150 },
            { name: 'Opcion', prop: 'dft_action', width: 150 },
        ];
        this.columnsProductosValidados.cols = columns;
    }
}
