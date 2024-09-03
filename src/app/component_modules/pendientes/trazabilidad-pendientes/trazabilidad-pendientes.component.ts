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
import { Agotado } from './agotado/agotado.component';
import { TramitePendientesComponent } from './tramite-pendientes/tramite-pendientes.component';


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
    columnas: any = { cols: [], allColumns: [] };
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

    async cambiarEstadoPendiente(obj) {
        let data = {
            isFromHc: obj.from_hc_pendiente
        }

        let result = await this.TrazabilidadPendientesService.put('cambiarEstadoPendiente', data, obj.id_pendiente)

    }

    async obtenerOpciones(opcion, obj) {

        if (opcion == 1) {

            const dialogRef = this.dialog.open(TramitePendientesComponent, {
                data: obj,
                maxWidth: '95vw',
                maxHeight: '95vh',
                width: '740px',
                height: '250px',
                disableClose: true,
            })

            dialogRef.afterClosed().subscribe(async result => {
                if (result.success) {
                    this.filtrarBusqueda()
                }
            })

        } else if (opcion == 2) {

            this.cambiarEstadoPendiente(obj)
            this.filtrarBusqueda()

        } else if (opcion == 3) {

            const dialogRef = this.dialog.open(Agotado, {
                data: obj,
                maxWidth: '95vw',
                maxHeight: '95vh',
                width: '32%',
                height: '50%',
                disableClose: true,
            })

            dialogRef.afterClosed().subscribe(async result => {
                if (result.success) {
                    this.filtrarBusqueda()
                }
            })

        } else if (opcion == 4) {

            this.ultimaEntregaPDF(obj)

        }
    }

    async ultimaEntregaPDF(data) {

        console.log(data)
        var pdf = await this.TrazabilidadPendientesService.generarPDfUltimaEntrega(data)

        if (this._snackBar.valError(pdf)) return;
        else {
            this.verPDF(pdf.payload)
        }

    }

    async verPDF(base64String) {
        try {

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
            }, 10000);
        } catch (error) {
            this._snackBar.open("Error al obtener o procesar el archivo PDF", "w")
            console.error('Error al obtener o procesar el archivo PDF:', error);
        }
    }

    getAlertaFecha(fecha: string) {
        const fechaActual = new Date();
        const fechaVencimiento = new Date(fecha);

        const diferenciaMilisegundos = fechaActual.getTime() - fechaVencimiento.getTime();

        const diferenciaHoras = diferenciaMilisegundos / (1000 * 60 * 60);

        if (diferenciaHoras >= 24 && diferenciaHoras < 48) {
            return 'alerta-24h';
        } else if (diferenciaHoras >= 48) {
            return 'alerta-48h';
        } else {
            return '';
        }
    }

    toggle(col) {
        const isChecked = this.isChecked(col);

        if (isChecked) {
            const index = this.columnas.cols.findIndex(c => c.name === col.name);
            if (index !== -1) {
                col.removedIndex = index;
                this.columnas.cols = this.columnas.cols.filter(c => c.name !== col.name);
            }
        } else {
            if (col.removedIndex !== undefined) {
                this.columnas.cols.splice(col.removedIndex, 0, col);
                delete col.removedIndex;
            } else {
                this.columnas.cols.push(col);
            }
            this.columnas.cols.sort((a, b) => a.initialIndex - b.initialIndex);
        }
    }


    isChecked(col) {
        return this.columnas.cols.some(c => c.name === col.name);
    }

    inicializarTabla() {
        let columns: any = [
            { name: 'FARMACIA', prop: 'bodegas', width: 100, index: 0 },
            { name: 'PACIENTE', prop: 'paciente', width: 200, index: 1 },
            { name: 'FORMULA', prop: 'formula_papel', width: 60, index: 2 },
            { name: 'DIRECCION', prop: 'direccion_paciente', width: 100, index: 3 },
            { name: 'NOMBRE PRODUCTO', prop: 'producto', width: 255, index: 4 },
            { name: 'CANT.', prop: 'cantidad', width: 40, index: 5 },
            { name: 'ESTADO', prop: 'sw_estado', width: 70, index: 6 },
            { name: 'PED. DUANA', prop: 'pedido_duana', width: 105, index: 7 },
            { name: 'PED. FARMACIA', prop: 'pedido_farmacia', width: 105, index: 8 },
            { name: 'ORDEN COMPRA', prop: 'orden_compra', width: 105, index: 9 },
            { name: 'TRASLADO', prop: 'traslado_id', width: 125, index: 10 },
            { name: 'OBSERVACION', prop: 'en_farmacia', width: 105, index: 11 },
            { name: 'AGOTADO', prop: 'pdf_agotado', width: 50, index: 12 },
            { name: '', prop: 'opciones', width: 15, index: 13 },
        ];

        this.columnas.cols = [...columns];
        this.columnas.allColumns = [...columns];
    }

}
