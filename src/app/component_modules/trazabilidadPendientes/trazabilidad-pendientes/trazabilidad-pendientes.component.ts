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
    empresas = [];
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
    estadoFormulaSeleccionado = "";

    @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_1: ElementRef;

    constructor(private TrazabilidadPendientesService: TrazabilidadPendientesService,
        // @Inject(MAT_DIALOG_DATA) public data: any,
        public dialog: MatDialog,
        private _snackBar: SnackBarService,
        private texto: Texto,
        private ramdom: Ramdom,
        public tabla: Tabla,
        public fecha: Fecha,
        private comunicacionesService: ComunicacionesService
    ) { }

    @ViewChild('content', { static: false }) el!: ElementRef;

    async ngOnInit() {
        this.empresas = JSON.parse(localStorage.getItem('empresas'))

        this.comunicacionesService.empresas.subscribe(empresas => {
            if (empresas.length)
                this.empresas = empresas;
        });

        this.comunicacionesService.centrosUtilidad.subscribe(centrosUtilidad => {
            this.centrosUtilidad = centrosUtilidad;
        });

        this.comunicacionesService.bodegas.subscribe(bodegas => {
            this.bodegas = bodegas;
        })
    }

    ngAfterViewInit(): void {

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

    async filtrarBusqueda(){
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
        this.comunicacionesService.hideLoader();
    }

    inicializarTabla() {
        let width = 150;
        let columns: any = [
            { name: 'FEC. FORMULA', prop: 'fecha_formula', width: 120 },
            { name: 'FEC. REGISTRO FORM', prop: 'fecha_form', width: 120 },
            { name: 'FEC. ENTREGA', prop: 'fecha_entrega', width: 120 },
            { name: 'FEC. PENDIENTE', prop: 'fecha_pendiente', width: 120 },
            { name: 'FORMULA', prop: 'formula_papel', width: 80 },
            { name: 'PACIENTE ID', prop: 'afiliado_id', width: 80 },
            { name: 'NOMBRE PACIENTE', prop: 'paciente', width: 120 },
            { name: 'TIPO PRODUCTO', prop: 'pos', width: 60 },
            { name: 'CODIGO PRODUCTO', prop: 'codigo_medicamento', width: 100 },
            { name: 'NOMBRE PRODUCTO', prop: 'producto', width: 220 },
            { name: 'PLAN', prop: 'plan', width: 90 },
            { name: 'ESTADO', prop: 'sw_estado', width: 90 },
            { name: 'FEC. DESPACHO', prop: 'fecha_despacho', width: 120 },
            { name: 'ENTREGA', prop: 'entrega', width: 100 },
        ];

        this.columnas.cols = columns;
    }

}
