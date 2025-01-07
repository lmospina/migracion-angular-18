import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormControl } from '@angular/forms';
import ComunicacionesService from '../../../services/comunicaciones.service';
import Texto from '../../../helpers_g/texto';
import Tabla from '../../../helpers_g/tabla';
import { TrazabilidadPendientesService } from '../../../services/trazabilidadPendientes/trazabilidadPendientes.service';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { colorSets } from '@swimlane/ngx-charts';
import { ChangeDetectorRef } from '@angular/core';


@Component({
    selector: 'app-datos-pendientes',
    templateUrl: './datos-pendientes.component.html',
    styleUrls: ['./datos-pendientes.component.scss']
})
export class DatosPendientesComponent implements OnInit {
    fechaInicial = "";
    fechaFinal = "";
    empresas = [{
        empresa_id: "FD",
        razon_social: "FARMACIAS DUANA",
        descripcion: "FARMACIAS DUANA",
        sw_tipo_empresa: "0",
    }];
    centrosUtilidad = [];
    bodegas = [];
    nombreCentroUtilidad = "";
    nombreBodega = "";
    empresaSeleccionada = "";
    centroUtilidadSeleccionado = "";
    bodegaSeleccionada = "";
    nombreEmpresa = "";
    totalFormulas: number = 0;
    totalFormulasPendientes: number = 0;
    totalPendientes: number = 0;
    totalPendientesEntregados: number = 0;
    totalMedicamentosPend: number = 0;
    totalPacientesPend: number = 0;
    totalDomiciliosPend: number = 0;
    totalEntregasFarmaciaPend: number = 0;
    totalEntregasFarmacia: number = 0;
    totalDomicilios: number = 0;
    topMedicamentosPend: Array<any> = [];
    topBarriosDomicilios: Array<any> = [];
    topFarmaciasEntrega: Array<any> = [];
    columnas: any = { cols: [], allColumns: [] };
    opened_: boolean;


    // Configuración gráfico barrios
    view: [number, number] = [700, 400];
    showXAxis = true;
    showYAxis = true;
    gradient = false;
    showLegend = true;
    showXAxisLabel = true;
    xAxisLabel = 'Barrio';
    xAxisLabelFarmacias = 'Farmacia';
    showYAxisLabel = true;
    yAxisLabel = '# Domicilios pendientes';
    yAxisLabelFarmacias = '# Entregas pendientes';

    colorScheme = colorSets.find(s => s.name === 'cool');
    @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_1: ElementRef;

    constructor(private comunicacionesService: ComunicacionesService,
        public tabla: Tabla,
        private texto: Texto,
        private _snackBar: SnackBarService,
        private TrazabilidadPendientesService: TrazabilidadPendientesService,
        private cdr: ChangeDetectorRef
    ) { }

    ngOnInit(): void {
        this.subscribeOpenedMenu();
        this.inicializarTabla();
        this.tabla.resizeTable(600);

        this.comunicacionesService.centrosUtilidad.subscribe(centrosUtilidad => {
            this.centrosUtilidad = centrosUtilidad.filter(cu => cu.sw_topes == 1);
        })

        this.comunicacionesService.bodegas.subscribe(bodegas => {
            this.bodegas = bodegas.filter(bod => bod.departamento == '017');
        })
    }

    subscribeOpenedMenu() {
        this.comunicacionesService.opened_.subscribe(opened_ => {
            this.opened_ = opened_;
            this.tabla.resizeTable(600);
        })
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

    cargarDatosGraficoBarrios(data) {
        this.topBarriosDomicilios = data
            .filter(item => item.name !== null)
            .map(item => ({
                name: item.name,
                value: item.value || 0,
            }));
    }

    cargarDatosGraficoFarmacias(data) {
        this.topFarmaciasEntrega = data
            .filter(item => item.dpto == '017')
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
                estadoFormula: '',
            }

            var topMedicamentos = await this.TrazabilidadPendientesService.get('obtenerTopMedicamentos', obj)
            var topBarriosDomicilios = await this.TrazabilidadPendientesService.get('obtenerTopBarriosDomicilio', obj)
            var topFarmaciasDomicilios = await this.TrazabilidadPendientesService.get('obtenerTopFarmaciasDomicilio', obj)
            var contarPendientes = await this.TrazabilidadPendientesService.get('contarPendientes', obj)

            this.totalFormulas = contarPendientes.payload.payload[0].total_formulas
            this.totalFormulasPendientes = contarPendientes.payload.payload[0].total_formulas_pendientes
            this.topMedicamentosPend = topMedicamentos.payload.payload
            this.totalPendientes = contarPendientes.payload.payload[0].total_pendientes
            this.totalPendientesEntregados = contarPendientes.payload.payload[0].total_entregados
            this.totalMedicamentosPend = contarPendientes.payload.payload[0].total_unidades
            this.totalPacientesPend = contarPendientes.payload.payload[0].total_pacientes
            this.totalDomiciliosPend = contarPendientes.payload.payload[0].total_domicilios_pdte
            this.totalDomicilios = contarPendientes.payload.payload[0].total_entregas_domicilios
            this.totalEntregasFarmaciaPend = contarPendientes.payload.payload[0].total_entrega_farmacia_pdte
            this.totalEntregasFarmacia = contarPendientes.payload.payload[0].total_entregas_farmacia

            this.cargarDatosGraficoBarrios(topBarriosDomicilios.payload.payload)
            this.cargarDatosGraficoFarmacias(topFarmaciasDomicilios.payload.payload)

            this.comunicacionesService.hideLoader();
            this.inicializarTabla()
            this.ngAfterViewInit()
            this.tabla.resizeTable(200);
        }
    }

    inicializarTabla() {
        let columns: any = [
            { name: '# PENDIENTES', prop: 'veces_pedido', porcent: 5, index: 0 },
            { name: 'COD. MEDICAMENTO', prop: 'codigo_medicamento', porcent: 6, index: 1 },
            { name: 'DESCRIPCIÓN', prop: 'producto', porcent: 40, index: 2 },

        ];
        this.columnas.cols = columns;
        this.columnas.allColumns = columns;
    }

    ngAfterViewInit(): void {
        const item = this.my_table_1.nativeElement;
        new ResizeObserver((entries) => {
            this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
        }).observe(item);
    }
}
