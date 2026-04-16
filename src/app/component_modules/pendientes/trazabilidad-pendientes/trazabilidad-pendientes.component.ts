import { Component, OnInit, ViewChild, ElementRef, Inject, AfterViewInit } from '@angular/core';
import { formatDate } from '@angular/common';
import { TrazabilidadPendientesService } from '../../../services/trazabilidadPendientes/trazabilidadPendientes.service';
import { ColumnMode, SelectionType } from '@swimlane/ngx-datatable';
import Texto from '../../../helpers_g/texto';
import Ramdom from '../../../helpers_g/random';
import Tabla from '../../../helpers_g/tabla';
import Fecha from '../../../helpers_g/fecha';
import { environment } from '../../../../environments/environment';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import ComunicacionesService from '../../../services/comunicaciones.service';
import { Agotado } from './agotado/agotado.component';
import { TramitePendientesComponent } from './tramite-pendientes/tramite-pendientes.component';
import { DispensarFormulangService } from '../../../services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import { NovedadesEntrega } from './novedades-entrega/novedades-entrega.component';
import * as XLSX from 'xlsx';
import { DftDatePickerComponent } from 'src/app/component_utilities/dft-date-picker/dft-date-picker.component';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';

@Component({
    selector: 'app-trazabilidad-pendientes',
    templateUrl: './trazabilidad-pendientes.component.html',
    styleUrls: ['./trazabilidad-pendientes.component.scss']
})
export class TrazabilidadPendientesComponent implements OnInit, AfterViewInit {

    fechaFinal = "";
    miFechaInicial: string = new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split('T')[0];
    fechaInicial = this.miFechaInicial;
    opcionEstadoFormula = [
        { viewValue: "Pendiente", value: "0" },
        { viewValue: "Entregado", value: "1" },
        { viewValue: "Con novedades", value: "2" }
    ];
    opcionTipoBusqueda = [
        { viewValue: "Documento del paciente", value: "0", filterRow: "afiliado_id" },
        { viewValue: "Nombre del paciente", value: "1", filterRow: "paciente" },
        { viewValue: "Número Formula", value: "2", filterRow: "formula_papel" },
        { viewValue: "Pedido Duana", value: "3", filterRow: "pedido_duana" },
        { viewValue: "Pedido Cosmitet", value: "4", filterRow: "pedido_farmacia" },
        { viewValue: "Orden compra", value: "5", filterRow: "orden_compra" },
        { viewValue: "Traslado", value: "6", filterRow: "traslado_id" },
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
    tipoBusquedaSeleccionado = "";
    listadoPendientes: Array<any> = [];
    listadoPendientesCSV: Array<any> = []; //SOLUCION TEMPORAL A PENDIENTES ENTREGADOS PERO NO DESPACHADOS AL PACIENTE
    filtradosPendientes: Array<any> = [];
    filtroPaciente: string = '';
    columnas: any = { cols: [], allColumns: [] };
    estadoFormulaSeleccionado = this.opcionEstadoFormula[0].value;
    opened_: boolean;
    seleccionadas: any[] = [];
    selectionType: SelectionType = SelectionType.checkbox;
    rowIdentity = (row: any) => row;

    @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_1: ElementRef;

    constructor(
        private TrazabilidadPendientesService: TrazabilidadPendientesService,
        private DispensarHCService: DispensarFormulangService,
        public dialog: MatDialog,
        private _snackBar: SnackBarService,
        private texto: Texto,
        private ramdom: Ramdom,
        public tabla: Tabla,
        public fecha: Fecha,
        //public SelectionType: SelectionType.checkbox,
        private comunicacionesService: ComunicacionesService
    ) { }

    async ngOnInit() {
        this.subscribeOpenedMenu()
        this.inicializarTabla();
        this.tabla.resizeTable(600);

        this.comunicacionesService.centrosUtilidad.subscribe(centrosUtilidad => {
            this.centrosUtilidad = centrosUtilidad.filter(cu => cu.sw_topes == 1);
        });

        this.comunicacionesService.bodegas.subscribe(bodegas => {
            this.bodegas = bodegas.filter(bod => ['017', '014'].includes(bod.departamento));
        });
    }

    subscribeOpenedMenu() {
        this.comunicacionesService.opened_.subscribe(opened_ => {
            this.opened_ = opened_;
            this.tabla.resizeTable(600);
        })
    }

    ngAfterViewInit(): void {
        const item = this.my_table_1.nativeElement;
        new ResizeObserver((entries) => {
            this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
        }).observe(item);
    }

    countPatientOccurrences() {
        const patientCount = {};
        this.listadoPendientes.forEach(item => {
            const patientName = item.paciente; // Reemplaza 'paciente' con el nombre correcto de tu propiedad
            patientCount[patientName] = (patientCount[patientName] || 0) + 1;
        });
        return patientCount;
    }

    filtrarTabla() {
        const valorFiltroPaciente = this.filtroPaciente.toLowerCase().trim(); // Asegurarse que afiliado_ID sea un string

        const filterRow = this.opcionTipoBusqueda.find(
            (opcion) => opcion.value === this.tipoBusquedaSeleccionado
        )?.filterRow;

        this.filtradosPendientes = this.listadoPendientes.filter((item) => {
            const valorCampo = item[filterRow]?.toString()?.toLowerCase() || ''; // Obtener el valor del campo
            return valorCampo.includes(valorFiltroPaciente); // Comparar con el filtro
        });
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
        console.log(this.centrosUtilidad)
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
            var pendientes = await this.TrazabilidadPendientesService.get('listarPendientes', obj)
            this.comunicacionesService.hideLoader();
            if (this._snackBar.valError(pendientes)) return;

            pendientes.payload.forEach(element => {
                element.numero_pedido = element.pedido_farmacia ? element.pedido_farmacia : element.pedido_duana
                element.paciente_id = element.afiliado_id
                element.celular_telefono = element.telefono_domicilio
            });

            this.listadoPendientes = pendientes.payload;
            this.filtradosPendientes = this.listadoPendientes

            this.inicializarTabla()
            this.ngAfterViewInit()
            this.tabla.resizeTable(200);
        }

    }

    onSelect({ selected }: { selected: any[] }) {
        this.seleccionadas = [...selected];
        console.log('seleccionadas:', this.seleccionadas);
    }

    async descargarCsv2() {

        //SOLUCION TEMPORAL A LOS PENDIENTES DESPACHADOS QUE APARECEN COMO ENTREGADOS
        this.comunicacionesService.showLoader();
        var obj = {
            fechaInicial: this.fechaInicial,
            fechaFinal: this.fechaFinal,
            empresa: this.empresaSeleccionada,
            centroUtilidad: this.centroUtilidadSeleccionado,
            bodega: this.bodegaSeleccionada,
            estadoFormula: 1,
        }

        var pendientes = await this.TrazabilidadPendientesService.get('listarPendientes', obj)
        this.comunicacionesService.hideLoader();
        if (this._snackBar.valError(pendientes)) return;

        var pendientesFiltrados = pendientes.payload;
        this.listadoPendientesCSV = pendientesFiltrados


        const headerMapping: { [key: string]: string } = {
            bodegas: "FARMACIA",
            afiliado_id: "DOC. PACIENTE",
            paciente: "PACIENTE",
            latitud_longitud: "LATITUD-LONGITUD",
            telefono_domicilio: "TELEFONO",
            entrega: "ENTREGA EN",
            formula_papel: "FORMULA",
            producto: "PRODUCTO",
            cantidad: "CANTIDAD",
            // dias_entrega: "DIAS ENTREGA DOMICILIO",
            // franja_horaria_entrega: "FRANJA HORARIA ENTR. DOMICILIO",
            barrio_domicilio: "BARRIO",
            direccion_domicilio: "DIRECCION",
            // dias_entrega_farmacia: "DIAS ENTREGA FARMACIA",
            // horario_entrega_farmacia: "FRANJA HORARIA ENTR. FARMACIA",
            direccion_farmacia: "DIRECCION FARMACIA",
            fecha_pendiente: "FECHA PENDIENTE",
            fecha_registro2: "FECHA ENTREGA",
            pedido_duana: "PED. DUANA",
            pedido_multiple: "PED. FINAL",
            pedido_farmacia: "PED. COSMITET",
            orden_compra: "ORDEN COMPRA",
            traslado_id: "TRASLADO",
            en_farmacia: "OBSERVACION",
            estado_sms: "ESTADO DEL PENDIENTE"
        };

        const datosTransformados = this.listadoPendientes.map(item => {
            const nuevoItem: any = {};
            Object.keys(headerMapping).forEach(key => {
                nuevoItem[headerMapping[key]] = item[key];
            });
            nuevoItem["ESTADO"] = "PENDIENTE";
            return nuevoItem;
        });

        const datosTransformados2 = this.listadoPendientesCSV.map(item => {
            const nuevoItem: any = {};
            Object.keys(headerMapping).forEach(key => {
                nuevoItem[headerMapping[key]] = item[key];
            });
            nuevoItem["ESTADO"] = "ENTREGADO";
            return nuevoItem;
        });

        const worksheetPendientes = XLSX.utils.json_to_sheet(datosTransformados);
        const worksheetEntregados = XLSX.utils.json_to_sheet(datosTransformados2);

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheetPendientes, 'Pendientes');
        XLSX.utils.book_append_sheet(workbook, worksheetEntregados, 'Entregados');

        XLSX.writeFile(workbook, 'listado_pendientes_y_entregados.xlsx');
    }

    async descargarCsv1() {

        const headerMapping: { [key: string]: string } = {
            bodegas: "FARMACIA",
            afiliado_id: "DOC. PACIENTE",
            paciente: "PACIENTE",
            latitud_longitud: "LATITUD-LONGITUD",
            telefono_domicilio: "TELEFONO",
            entrega: "ENTREGA EN",
            formula_papel: "FORMULA",
            producto: "PRODUCTO",
            cantidad: "CANTIDAD",
            dias_entrega: "DIAS ENTREGA",
            // franja_horaria_entrega: "FRANJA HORARIA ENTR.",
            // dias_entrega_farmacia: "DIAS ENTREGA FARMACIA",
            barrio_domicilio: "BARRIO",
            direccion_domicilio: "DIRECCION",
            // horario_entrega_farmacia: "FRANJA HORARIA ENTR. FARMACIA",
            // direccion_farmacia: "DIRECCION FARMACIA",
            fecha_pendiente: "FECHA PENDIENTE",
            fecha_registro2: "FECHA ENTREGA",
            stado_sms: "ESTADO PDT",
            pedido_duana: "PED. DUANA",
            pedido_multiple: "PED. FINAL",
            pedido_farmacia: "PED. COSMITET",
            orden_compra: "ORDEN COMPRA",
            traslado_id: "TRASLADO",
            en_farmacia: "OBSERVACION",
            sw_estado: "ESTADO",
            estado_sms: "ESTADO DEL PENDIENTE"
        };

        const datosTransformados = this.listadoPendientes.map(item => {
            const nuevoItem: any = {};
            Object.keys(headerMapping).forEach(key => {
                nuevoItem[headerMapping[key]] = item[key];
            });
            return nuevoItem;
        });

        const worksheet = XLSX.utils.json_to_sheet(datosTransformados);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Datos');

        XLSX.writeFile(workbook, 'listado_entregados.xlsx');
    }

    async descargarCsv() {
        if (this.estadoFormulaSeleccionado == '1') this.descargarCsv1()
        else this.descargarCsv2()
    }

    async cambiarEstadoPendiente(obj) {
        let data = {
            isFromHc: obj.from_hc_pendiente
        }

        let result = await this.TrazabilidadPendientesService.put('cambiarEstadoPendiente', data, obj.id_pendiente)

    }

    async tramiteMultiple() {
        const dialogRef = this.dialog.open(TramitePendientesComponent, {
            data: {
                items: this.seleccionadas,
                editable: false
            },
            maxWidth: '95vw',
            maxHeight: '95vh',
            width: '740px',
            height: '250px',
            disableClose: true,
        })

        dialogRef.afterClosed().subscribe(async result => {
            if (result.success) {
                this.seleccionadas = []
                this.filtrarBusqueda()
            }
        })
    }

    async obtenerOpciones(opcion, obj) {

        if (opcion == 1) {

            const dialogRef = this.dialog.open(TramitePendientesComponent, {
                data: {
                    items: [obj],
                    editable: true
                },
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
            console.log("OBJ IMPRIMIR PDF", obj)
            this.comunicacionesService.showLoader();
            this.ultimaEntregaPDF(obj)
            this.comunicacionesService.hideLoader();
        } else if (opcion == 5) {
            const dialogRef = this.dialog.open(NovedadesEntrega, {
                data: obj,
                maxWidth: '95vw',
                maxHeight: '95vh',
                width: '32%',
                height: '40%',
                disableClose: false,
            })
        } else if (opcion == 6) {
            const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                data: { title: 'Mensaje del Sistema', mensaje: 'Desea enviar SMS?' },
            });

            dialogRef.afterClosed().subscribe(async result => {
                if (result === true) {
                    await this.envioSms(obj)
                }
            })
        }
    }

    async ultimaEntregaPDF(data) {

        if (data.from_hc_pendiente) {

            var obj = {
                evolucion_id: data.evolucion_id,
                tipoPacienteId: data.tipo_id_paciente,
                pacienteId: data.afiliado_id,
                pendientes: 0,
                direccion: data.direccion_domicilio ? data.direccion_domicilio : data.direccion_farmacia + " Farmacia"
            }
            let medicamentos_PDF = await this.DispensarHCService.get('listarMedicamentosDispensados', obj);

            if (this._snackBar.valError(medicamentos_PDF)) return;
            else {
                this.verPDF(medicamentos_PDF.payload.base64)
            }

        } else {
            var pdf = await this.TrazabilidadPendientesService.generarPDfUltimaEntrega(data)

            if (this._snackBar.valError(pdf)) return;
            else {
                this.verPDF(pdf.payload.base64)
            }
        }
    }

    /**
     * Formatea a fecha a estructura: yyy-mm-dd
     * @param fecha
     * @returns
     */
    formatearFecha(fecha) {

        if (fecha) {
            const date = new Date(fecha);

            const day = String(date.getUTCDate()).padStart(2, '0');
            const month = String(date.getUTCMonth() + 1).padStart(2, '0');
            const year = date.getUTCFullYear();

            const hours = String(date.getUTCHours()).padStart(2, '0');
            const minutes = String(date.getUTCMinutes()).padStart(2, '0');
            const seconds = String(date.getUTCSeconds()).padStart(2, '0');

            return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
        } else {
            return null;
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

    obtenerAlertaFecha(fecha: string) {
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
            // { name: 'EST.', prop: 'sw_estado', width: 40, index: 1 },
            { name: 'FARMACIA', prop: 'bodegas', porcent: 0.5, index: 0 },
            { name: 'PACIENTE', prop: 'paciente', porcent: 5, index: 1 },
            { name: 'FORMULA', prop: 'formula_papel', porcent: 1, index: 2 },
            { name: 'DIRECCION', prop: 'direccion_domicilio', porcent: 3, index: 3 },
            { name: 'PRODUCTO', prop: 'producto', porcent: 5, index: 4 },
            { name: 'CANT.', prop: 'cantidad', porcent: 0.1, index: 5 },
            { name: 'ENTR.', prop: 'dias_entrega', porcent: 0.1, index: 6 },
            { name: 'F. PEND.', prop: 'fecha_pendiente', porcent: 0.4, index: 7 },
            { name: 'F. ENTR.', prop: 'fecha_registro2', porcent: 0.4, index: 8 },
            { name: 'ESTADO PDT', prop: 'estado_sms', porcent: 2, index: 9 },
            { name: 'PED. DUANA', prop: 'pedido_duana', porcent: 2, index: 10 },
            { name: 'PED. COSMITET', prop: 'pedido_farmacia', porcent: 2, index: 11 },
            { name: 'ORDEN COMPRA', prop: 'orden_compra', porcent: 2.5, index: 12 },
            { name: 'TRASLADO', prop: 'traslado_id', porcent: 2.5, index: 13 },
            { name: 'OBSERVACION', prop: 'en_farmacia', porcent: 2.5, index: 14 },
            { name: 'AGOTADO', prop: 'pdf_agotado', porcent: 0.4, index: 15 },
            { name: '', prop: 'opciones', porcent: 0.1, index: 16 },
        ];

        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }

    async envioSms(obj) {
        this.TrazabilidadPendientesService.comunicacionesService.showLoader()
        let arreglo = []
        arreglo.push(obj)
        let result = await this.TrazabilidadPendientesService.post("envioSms", { arreglo })
        this.TrazabilidadPendientesService.comunicacionesService.hideLoader()
        if (this._snackBar.valError(result)) return
        this._snackBar.open('Se envio el sms correctamente', 's')
    }

}
