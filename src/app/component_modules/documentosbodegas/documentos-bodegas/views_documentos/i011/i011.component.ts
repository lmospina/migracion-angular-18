import { Component, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { Router } from "@angular/router";
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import Tabla from 'src/app/helpers_g/tabla';
import Texto from 'src/app/helpers_g/texto';
import { I011Service } from 'src/app/services/bodegas/I011/i011.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { AddItemsLotes } from './add-items-lotes/add-items-lotes.component'
import { NgDialogAnimationService } from 'src/app/services/dialog.service';

@Component({
    selector: 'app-i011',
    templateUrl: './i011.component.html',
    styleUrls: ['./i011.component.scss']
})
export class I011Component implements OnInit {

    // -------------------------- Variables + Constructor -------------------------- \\

    config = { ctrl: this }
    data: any
    doc_tmp_id: number = 0
    columnas: any = { ...this.tabla.columnas }
    columnas2: any = { ...this.tabla.columnas }
    loading: boolean = false

    listaBodegas: any = []
    valueBodegas: any
    listaEmpresas: any = []
    valueEmpresas: any
    listaDocumento: any = []
    valueDocumento: any
    listaNovedades: any = []
    valueNovedades: any
    valueObservacion: String
    ListaProductosDevueltos: any = []
    ListaProductosValidados: any = []
    opened_: boolean
    edicion: boolean = false

    constructor(
        private router: Router,
        public tabla: Tabla,
        public texto: Texto,
        private _snackBar: SnackBarService,
        private service: I011Service,
        public dialog: MatDialog,
        public _dialog: NgDialogAnimationService,
    ) { this.data = this.router.getCurrentNavigation().extras.state }


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        console.log("this.data in I008 >>> ", this.data);
        this.doc_tmp_id = (this.data.doc_tmp_id != null && this.data.doc_tmp_id != 0 && this.data.doc_tmp_id != undefined) ? this.data.doc_tmp_id : this.doc_tmp_id;
        await this.listarBodegas()
        await this.listarEmpresas()
        this.subscribeOpenedMenu()
        this.inicializarTabla()
        this.tabla.resizeTable(300)

        if (this.doc_tmp_id > 0) {
            this.valueBodegas = this.listaBodegas.find(item => item.bodega === this.data.bodega)
            this.valueEmpresas = this.listaEmpresas.find(item => item.empresa_id === this.data.farmacia_id.trim())
            await this.listarDevoluciones()
            this.valueDocumento = this.listaDocumento.find(item => item.numero === this.data.numero_edb)
            this.valueObservacion = this.data.observacion ? this.data.observacion : ''
            await this.consultarDetalleDevolucion()
            await this.consultarProductosValidados()
            this.listarNovedades()
            this.inicializarTabla()
            this.inicializarTabla2()
            this.tabla.resizeTable(300)
        }

    }

    asignar(campo: string, $event) {
        this[campo] = $event;
        if (campo == 'valueEmpresas') {
            this.listarDevoluciones()
        } else if (campo == 'valueDocumento') {
            this.consultarDetalleDevolucion()
            this.listarNovedades()
            this.inicializarTabla()
            this.tabla.resizeTable(300)
        } else if (campo == 'valueBodegas') {
            this.valueEmpresas = undefined
            this.valueDocumento = undefined
        }
    }

    asignarTabla(tabla, campo, index, $event) {
        this[tabla][index][campo] = $event
    }

    atras() {
        this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
    }

    esTemporal() {
        return (this.doc_tmp_id != null && this.doc_tmp_id != 0 && this.doc_tmp_id != undefined) ? true : false;
    }

    eliminarTmp() {
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: { title: 'Mensaje del Sistema', mensaje: 'Desea eliminar el documento?' },
        });

        dialogRef.afterClosed().subscribe(async result => {
            if (result == true) {
                await this.eliminarGetDocTemporal()
                this.valueDocumento = undefined
                this.ListaProductosDevueltos = undefined
                this.ListaProductosValidados = undefined
                this.valueObservacion = undefined
                this.doc_tmp_id = 0
                this.inicializarTabla()
                this.inicializarTabla2()
                this.tabla.resizeTable(300)
            }
        })
    }

    agregarItemsLotes(row) {
        console.log("actualizarProducto ------------------------ ", row);

        if (this.valueObservacion == undefined || this.valueObservacion == '') {
            this._snackBar.open('Diligenciar la observacion para continuar', 'e')
            return
        }

        let data = {
            row: row,
            doc_tmp_id: this.doc_tmp_id,
            numero_doc: this.valueDocumento.numero,
            empresa_envia: this.valueEmpresas.empresa_id,
            observacion: this.valueObservacion,
            abreviatura: this.data.prefijo,
            bodega_doc_id: this.data.bodegas_doc_id
        }

        const dialogRef = this._dialog.open(AddItemsLotes, {
            data: data,
            maxWidth: '55vw',
            width: '100%',
            // height: '95%',
            disableClose: true,
            animation: { to: 'bottom' }
        });

        dialogRef.afterClosed().subscribe(async result => {
            this.doc_tmp_id = result.doc_tmp_id
            await this.consultarDetalleDevolucion()
            await this.consultarProductosValidados()
            await this.listarNovedades()
            this.inicializarTabla()
            this.inicializarTabla2()
            this.tabla.resizeTable(300)
        })
    }

    async adicionarProducto(row) {
        if (this.doc_tmp_id != 0) {
            await this.agregarItem(row)
            await this.consultarDetalleDevolucion()
            await this.consultarProductosValidados()
            await this.listarNovedades()
            this.inicializarTabla()
            this.inicializarTabla2()
            this.tabla.resizeTable(300)
        } else {
            if (this.valueObservacion == undefined || this.valueObservacion == '') {
                this._snackBar.open('Diligenciar la observacion para continuar', 'e')
                return
            } else {
                await this.newDocTemporal()
                await this.agregarItem(row)
                await this.consultarDetalleDevolucion()
                await this.consultarProductosValidados()
                await this.listarNovedades()
                this.inicializarTabla()
                this.inicializarTabla2()
                this.tabla.resizeTable(300)
            }
        }
    }

    eliminarProducto(row) {
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: { title: 'Desea eliminar el siguiente producto?', mensaje: row.descripcion },
        });

        dialogRef.afterClosed().subscribe(async result => {
            if (result == true) {
                await this.eliminarItem(row)
                await this.consultarDetalleDevolucion()
                await this.consultarProductosValidados()
                await this.listarNovedades()
                this.inicializarTabla2()
                this.tabla.resizeTable(300)
            }
        })
    }

    habilitarAdicion(row) {
        if (row.cantidad_ingresada == undefined || row.cantidad_ingresada == "" || parseInt(row.cantidad_ingresada) <= 0) {
            return true
        }

        if (row.novedad == undefined || row.novedad == "") {
            return true
        }

        if (parseInt(row.cantidad_ingresada) > parseInt(row.cantidad)) {
            if (this.edicion) {
                return true
            } else {
                this.edicion = true
                this._snackBar.open('la cantidad ingresada no puede superar la cantidad enviada', 'w')
                return true
            }
        }

        this.edicion = false
        return false
    }

    async generarDocumento(dato) {
        let condicion = true;
        let productos = this.ListaProductosDevueltos
        let productos_devueltos = this.ListaProductosValidados

        if(this.ListaProductosDevueltos.length > 0){
            this._snackBar.open(`Deben validarse todos los productos.`, 'w');
            return;
        }

        productos_devueltos.forEach(data => {
            for (var i = 0; i < productos.length; i++) {
                if (data.movimiento_id == productos[i].movimiento_id) {
                    condicion = false;
                    this._snackBar.open('la cantidad ingresada para el producto ' + data.descripcion + ' tiene que coincidir con la cantidad devuelta', 'w')
                }
            }
        })

        if (condicion) {
            await this.crearDocumento(dato);
        }

    }


    //-----------------------------------Tabla-----------------------------------//

    subscribeOpenedMenu() {
        this.service.comunicacionesService.opened_.subscribe(opened_ => {
            this.opened_ = opened_
            this.tabla.resizeTable(600)
        })
    }

    inicializarTabla() {
        let width = 150;
        let columns: any = [
            { name: 'Torre', prop: 'torre', width: 1 },
            { name: 'Codigo', prop: 'codigo_producto', width: 1 },
            { name: 'Descripcion', prop: 'descripcion', width: 350 },
            { name: 'Cantidad', prop: 'cantidad', width: 1 },
            { name: 'Fecha. Vencimiento', prop: 'fecha_vencimiento', width: 1 },
            { name: 'Lote', prop: 'lote', width: 1 },
            { name: 'Cantidad Ingresar', prop: 'cantidad_ingresar', width: 1 },
            { name: 'Novedad', width: 100 },
            { name: 'Opcion', width: 1 },
        ];
        this.columnas.cols = columns
    }

    inicializarTabla2() {
        let width = 150;
        let columns: any = [
            { name: 'Torre', prop: 'torre', width: 1 },
            { name: 'Codigo', prop: 'codigo_producto', width: 1 },
            { name: 'Descripcion', prop: 'descripcion', width: 450 },
            { name: 'Fecha. Vencimiento', prop: 'fecha_vencimiento', width: 1 },
            { name: 'Lote', prop: 'lote', width: 1 },
            { name: 'Cantidad', prop: 'cantidad', width: 1 },
            { name: 'Novedad', prop: 'novedad', width: 100 },
            { name: 'Opcion', width: 1 },
        ];
        this.columnas2.cols = columns
    }


    //---------------------------------Servicios---------------------------------//

    async listarBodegas() {
        let result = await this.service.get('listarBodegas', {})
        if (this._snackBar.valError(result)) return []
        return this.listaBodegas = result.payload
    }

    async listarNovedades() {
        let result = await this.service.get('listarNovedades', {})
        if (this._snackBar.valError(result)) return []
        return this.listaNovedades = result.payload
    }

    async listarEmpresas() {
        let result = await this.service.get('listarEmpresas', {})
        if (this._snackBar.valError(result)) return []
        result.payload.forEach(element => {
            element.descripcion = element.razon_social
        });
        return this.listaEmpresas = result.payload
    }

    async listarDevoluciones() {
        this.service.comunicacionesService.showLoader()
        let obj = {
            bodega: this.valueBodegas.bodega,
            empresa: this.valueEmpresas.empresa_id
        }
        let result = await this.service.get('listarDevoluciones', obj)
        this.service.comunicacionesService.hideLoader()
        if (this._snackBar.valError(result)) return []
        result.payload.forEach(element => {
            element.descripcion = element.prefijo + '-' + element.numero
        });
        return this.listaDocumento = result.payload
    }

    async consultarDetalleDevolucion() {
        this.loading = true
        let obj = {
            numero_doc: this.valueDocumento.numero,
            prefijo: this.valueDocumento.prefijo,
            empresa_id: this.valueEmpresas.empresa_id
        }
        let result = await this.service.get('consultarDetalleDevolucion', obj)
        this.loading = false
        if (this._snackBar.valError(result)) return []
        result.payload.forEach(element => {
            element.cantidad_ingresada = 0
            element.novedad = ''
            element.novedadAnexa = ' '
        });

        return this.ListaProductosDevueltos = result.payload
    }

    async consultarProductosValidados() {
        this.loading = true
        let obj = {
            numero_doc: this.doc_tmp_id,
        }
        let result = await this.service.get('consultarProductosValidados', obj)
        this.loading = false
        if (this._snackBar.valError(result)) return []
        return this.ListaProductosValidados = result.payload
    }

    async eliminarGetDocTemporal() {
        this.service.comunicacionesService.showLoader()
        let obj = {
            doc_tmp_id: this.doc_tmp_id,
            numero: this.valueDocumento.numero,
            prefijo: this.valueDocumento.prefijo,
            listado: this.ListaProductosValidados
        }
        let result = await this.service.post('eliminarGetDocTemporal', obj);
        this.service.comunicacionesService.hideLoader()
        if (this._snackBar.valError(result)) return;
        this._snackBar.open(`Se elimino el documento temporal exitosamente`);
    }

    async newDocTemporal() {
        this.service.comunicacionesService.showLoader()
        let obj = {
            bodega_doc_id: this.data.bodegas_doc_id,
            numero_doc: this.valueDocumento.numero,
            empresa_envia: this.valueEmpresas.empresa_id,
            abreviatura: this.data.prefijo,
            observacion: this.valueObservacion,
        }
        let result = await this.service.post('newDocTemporal', obj)
        this.service.comunicacionesService.hideLoader()
        if (this._snackBar.valError(result)) return;
        this._snackBar.open(`Temporal guardado correctamente`);
        return this.doc_tmp_id = result.payload.doc_tmp_id
    }

    async agregarItem(producto) {
        console.log('PRODUCTOOO....', producto)
        this.service.comunicacionesService.showLoader()
        let obj = {
            codigoProducto: producto.codigo_producto,
            cantidad: producto.cantidad_ingresada,
            item_id: producto.movimiento_id,
            novedadId: producto.novedad,
            novedadAnexa: producto.novedadAnexa,
            numero_doc: this.valueDocumento.numero,
            empresa_envia: this.valueEmpresas.empresa_id,
            lote: producto.lote,
            fechaVencimiento: producto.fecha_vencimiento,
            total_costo: producto.total_costo,
            docTmpId: this.doc_tmp_id
        }
        let result = await this.service.post('agregarItem', obj)
        this.service.comunicacionesService.hideLoader()
        if (this._snackBar.valError(result)) return;
        this._snackBar.open(`producto agregado correctamente`);
    }

    async eliminarItem(producto) {
        this.service.comunicacionesService.showLoader()
        let obj = {
            item_id: producto.item_id,
            lote: producto.lote,
            cantidad: producto.cantidad,
            movimiento_id: producto.movimiento_id,
            docTmpId: this.doc_tmp_id
        }
        let result = await this.service.post('eliminarItem', obj)
        this.service.comunicacionesService.hideLoader()
        if (this._snackBar.valError(result)) return;
        this._snackBar.open(`Producto Borrado Correctamente`);
    }

    async crearDocumento(dato) {
        this.service.comunicacionesService.showLoader()
        let obj = {
            doc_tmp_id: this.doc_tmp_id,
            numero_doc: this.valueDocumento.numero,
            prefijo_doc: this.valueDocumento.prefijo,
            empresa_envia: this.valueDocumento.empresa_id,
            datoSeleccion: dato,
            nombreUsuario: JSON.parse(localStorage.getItem('data')).nombreUsuario
        }

        let result = await this.service.post('crearDocumento', obj)
        this.service.comunicacionesService.hideLoader()
        if (this._snackBar.valError(result)) return;
        this._snackBar.open(`Se creo el documento correctamente`);
        var response_html = result.payload.namePdf.replace('.pdf', '.html')
        let namePdf = '../../../../assets/documents_generated/generals/' + response_html
        window.open(namePdf, '_blank')
        this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
    }

}
