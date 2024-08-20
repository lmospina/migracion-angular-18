import { Component, OnInit, ViewChild, ElementRef, Inject, AfterViewInit } from '@angular/core';
import { formatDate } from '@angular/common';
import { TrazabilidadPendientesService } from '../../../services/trazabilidadPendientes/trazabilidadPendientes.service';
import { ColumnMode } from '../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import Texto from '../../../helpers_g/texto';
import Ramdom from '../../../helpers_g/random';
import Tabla from '../../../helpers_g/tabla';
import Fecha from '../../../helpers_g/fecha';
import { environment } from '../../../../environments/environment';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../services/comunicaciones.service';
import {IngresarTraslado} from './traslado/ingresar-traslado.component'
import { PedidoBodega } from './pedidoBodega/pedido-bodega.component';
import { Compras } from './compras/compras.component';
import { EnFarmacia } from './enFarmacia/en-farmacia.component';
import { Agotado } from './agotado/agotado.component';


@Component({
    selector: 'app-trazabilidad-pendientes',
    templateUrl: './trazabilidad-pendientes.component.html',
    styleUrls: ['./trazabilidad-pendientes.component.scss']
})
export class TrazabilidadPendientesComponent implements OnInit, AfterViewInit {

    fechaInicial = "";
    fechaFinal = "";
    opcionEstadoFormula = [
        { viewValue: "Pendiente", value: "0" },
        { viewValue: "Entregado", value: "1" },
        { viewValue: "No Reclama", value: "2" }
    ];
    empresas = [{
        empresa_id: "FD",
        razon_social: "FARMACIAS DUANA",
        descripcion: "FARMACIAS DUANA",
        sw_tipo_empresa: "0",
    }];
    centrosUtilidad = [];
    bodegas = [];
    nombreEmpresa = "";
    nombreCentroUtilidad = "";
    nombreBodega = "";
    empresaSeleccionada = "";
    centroUtilidadSeleccionado = "";
    bodegaSeleccionada = "";
    listadoPendientes: Array<any> = [];
    columnas: any = { ...this.tabla.columnas };
    estadoFormulaSeleccionado = this.opcionEstadoFormula[0].value;
    opened_: boolean;

    @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_1: ElementRef;

    constructor(private TrazabilidadPendientesService: TrazabilidadPendientesService,
        public dialog: MatDialog,
        private _snackBar: SnackBarService,
        private texto: Texto,
        private ramdom: Ramdom,
        public tabla: Tabla,
        public fecha: Fecha,
        private comunicacionesService: ComunicacionesService,
    ) { }

    @ViewChild('content', { static: false }) el!: ElementRef;

    async ngOnInit() {
        this.subscribeOpenedMenu()

        this.comunicacionesService.centrosUtilidad.subscribe(centrosUtilidad => {
            this.centrosUtilidad = centrosUtilidad;
        });

        this.comunicacionesService.bodegas.subscribe(bodegas => {
            this.bodegas = bodegas;
        })
        this.inicializarTabla()
        this.tabla.resizeTable(400);
    }

    subscribeOpenedMenu() {
        this.comunicacionesService.opened_.subscribe(opened_ => {
            this.opened_ = opened_;
            this.tabla.resizeTable(400);
        })
    }

    ngAfterViewInit(): void {
        const item = this.my_table_1.nativeElement;
        new ResizeObserver((entries) => {
            this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
        }).observe(item);
    }

    obtenerFecha(type: String, event: any) {
        let fecha = event;
        this.fechaInicial = (type == 'I') ? fecha : this.fechaInicial;
        this.fechaFinal = (type == 'F') ? fecha : this.fechaFinal;
    }

    seleccionarEmpresa(empresa: any) {
        let emp = this.empresas.filter(item => { return item.empresa_id == this.empresaSeleccionada })[0];
        let nombreEmpresa = emp.razon_social;
        this.nombreEmpresa = this.texto.recortarTexto(nombreEmpresa);

        this.comunicacionesService.obtenerCentrosUtilidadEmpresa(empresa);
        this.nombreBodega = "";
        this.nombreCentroUtilidad = "";
        this.bodegaSeleccionada = "";
        this.centroUtilidadSeleccionado = "";
        this.centrosUtilidad = [];
        this.bodegas = [];
    }

    seleccionarCentroUtilidad(centro: any) {
        let loginId = JSON.parse(localStorage.getItem("usuario") || '{}').rol.usuario_id

        this.comunicacionesService.obtenerBodegasEmpresaCentroUtilidad(this.empresaSeleccionada, centro, loginId, this.empresaSeleccionada);

        let nombreCentroUtilidad = this.centrosUtilidad.filter(item => { return item.centro_utilidad_id == this.centroUtilidadSeleccionado })[0].descripcion;
        this.nombreCentroUtilidad = this.texto.recortarTexto(nombreCentroUtilidad);

        this.bodegas = [];
        this.bodegaSeleccionada = "";
        this.nombreBodega = "";
    }

    async seleccionarBodega(bodega: any) {
        let nombreBodega = this.bodegas.filter(item => { return item.bodega_id == this.bodegaSeleccionada })[0]?.descripcion;
        this.nombreBodega = this.texto.recortarTexto(nombreBodega);
    }

    async filtrarBusqueda() {

        if (this.empresaSeleccionada == "") {
            this._snackBar.open("Indique la empresa para realizar la búsqueda.", 'w');
        } else {
            this.comunicacionesService.showLoader();
            var obj = {
                fechaInicial: this.fechaInicial,
                fechaFinal: this.fechaFinal,
                empresa: this.empresaSeleccionada,
                centroUtilidad: this.centroUtilidadSeleccionado,
                bodega: this.bodegaSeleccionada,
                estadoFormula: this.estadoFormulaSeleccionado,
            }

            var pendientes = await this.TrazabilidadPendientesService.listarPendientes(obj)

            this.listadoPendientes = pendientes.payload
            this.inicializarTabla()
            this.tabla.resizeTable(400);
            this.comunicacionesService.hideLoader();
        }

    }

    async obtenerOpciones(opcion, obj) {

        let data = {
        }

        if (opcion == 1) {

            const dialogRef = this.dialog.open(IngresarTraslado, {
                data: data,
                maxWidth: '95vw',
                maxHeight: '95vh',
                width: '30%',
                height: '30%',
                disableClose: true,
            })

            dialogRef.afterClosed().subscribe(async result => {
                console.log("dialogRef.afterClosed ------------------- ", result);
            })

        } else if (opcion == 2) {

            const dialogRef = this.dialog.open(PedidoBodega, {
                data: data,
                maxWidth: '95vw',
                maxHeight: '95vh',
                width: '30%',
                height: '30%',
                disableClose: true,
            })

            dialogRef.afterClosed().subscribe(async result => {
                console.log("dialogRef.afterClosed ------------------- ", result);
            })

        } else if (opcion == 3) {

            const dialogRef = this.dialog.open(Compras, {
                data: data,
                maxWidth: '95vw',
                maxHeight: '95vh',
                width: '30%',
                height: '30%',
                disableClose: true,
            })

            dialogRef.afterClosed().subscribe(async result => {
                console.log("dialogRef.afterClosed ------------------- ", result);
            })

        } else if (opcion == 4) {

            const dialogRef = this.dialog.open(Agotado, {
                data: data,
                maxWidth: '95vw',
                maxHeight: '95vh',
                width: '32%',
                height: '50%',
                disableClose: true,
            })

            dialogRef.afterClosed().subscribe(async result => {
                console.log("dialogRef.afterClosed ------------------- ", result);
            })

        } else if (opcion == 5) {

            const dialogRef = this.dialog.open(EnFarmacia, {
                data: data,
                maxWidth: '95vw',
                maxHeight: '95vh',
                width: '30%',
                height: '30%',
                disableClose: true,
            })

            dialogRef.afterClosed().subscribe(async result => {
                console.log("dialogRef.afterClosed ------------------- ", result);
            })

        }
    }

    //PENDIENTE POR MODIFICAR para mostrar fecha según los campos que se dejen
    formatearFecha(dateString) {
        if (dateString !== "") {
            const date = new Date(dateString);
            const day = date.getUTCDate().toString().padStart(2, '0');
            const month = (date.getUTCMonth() + 1).toString().padStart(2, '0'); // Enero es 0!
            const year = date.getUTCFullYear();
            return `${day}/${month}/${year}`;
        }
    }

    inicializarTabla() {
        let columns: any = [
            { name: 'FARMACIA', prop: 'bodegas', width: 100 },
            { name: 'PACIENTE ID', prop: 'afiliado_id', width: 80 },
            { name: 'NOMBRE PACIENTE', prop: 'paciente', width: 200 },
            { name: 'FORMULA', prop: 'formula_papel', width: 70 },
            { name: 'NOMBRE PRODUCTO', prop: 'producto', width: 250 },
            { name: 'CANTIDAD', prop: 'cantidad', width: 60 },
            { name: 'TIPO TRAMITE.', prop: '', width: 100 },
            { name: 'PED. DUANA', prop: '', width: 100 },
            { name: 'PED. COSMITET', prop: '', width: 100 },
            { name: 'ORDEN COMPRA', prop: '', width: 100 },
            { name: 'OBSERVACION', prop: '', width: 100 },
            { name: 'ESTADO', prop: 'sw_estado', width: 80 },
            { name: 'MÁS', prop: 'opciones', width: 20 },

            // { name: 'FEC. FORMULA', prop: 'fecha_formula', width: 90 },
            // { name: 'FEC. REGISTRO FORM', prop: 'fecha_form', width: 120 },
            // { name: 'FEC. ENTREGA', prop: 'fecha_entrega', width: 90 },
            // { name: 'FEC. PENDIENTE', prop: 'fecha_pendiente', width: 120 },
            // { name: 'PRODUCTO ID', prop: 'producto_id', width: 80 },
            // { name: 'PLAN', prop: 'plan', width: 90 },
            // { name: 'ESTADO', prop: 'sw_estado', width: 60 },
            // { name: 'FEC. DESPACHO', prop: 'fecha_despacho', width: 120 },
        ];

        this.columnas.cols = columns;
    }

}
