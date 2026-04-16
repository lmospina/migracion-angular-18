import { Component, Inject, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import Tabla from 'src/app/helpers_g/tabla';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { global } from '../../../helpers_g/global';
import { FormulacionExternaPendientesComponent } from '../formulacion-externa-pendientes/formulacion-externa-pendientes.component';

@Component({
    selector: 'app-dispensacion-realizar-entrega-externa',
    templateUrl: './dispensacion-realizar-entrega-externa.component.html',
    styleUrls: ['./dispensacion-realizar-entrega-externa.component.scss']
})
export class DispensacionRealizarEntregaExternaComponent implements OnInit {


    sw_domicilio_entrega: boolean = false;
    productosBloqueados: boolean = false;
    direccion_domicilio: string = "";
    observacionDomicilio: string = "";
    numero_domicilio: string = "";
    observacion_domicilio: string = "";
    observacion: string = "";
    barrioSeleccionado: any;
    telefono: string = "";
    formula_id: any = {};
    sw_sms: boolean = true;
    tiene_pendientes: boolean = false;

    formula: any = [];
    paciente: any = [];
    medicamentosTemporales: any = [];
    listaTipoFormula: any = [];
    listaBarrios: any = [];
    medicamentosBloqueados: any = [];
    _global: any = global
    config = { ctrl: this };

    @ViewChild('my_table_1', { static: false, read: ElementRef }) my_table_1: ElementRef;
    constructor(
        public tabla: Tabla,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private dialogRef: MatDialogRef<FormulacionExternaPendientesComponent>,
        private service: FormulacionExternaService,
        private _snackBar: SnackBarService,

    ) { }

    buscarBarrios = (term: string) => this.consultarBarrios(term);

    asignar(model: string, event: any) {
        console.log(`asignar: \n model: ${model} \n event: ${event} `);
        this[model] = event;
    }

    async entregaMedicamentos() {

        if (this.sw_domicilio_entrega === true && this.barrioSeleccionado.nivel_de_riesgo == 'Alto') {
            this._snackBar.open("No se permite el envío a domicilio para este barrio.", 'w')
            return;
        }

        if (this.formula.tmp_formula_id) { //Entrega
            this.generarEntrega()

        } else { // Entrega pendientes
            this.generarEntregaPendientes()
        }

    }

    async imprimirMedicamentosPendientesDispensados(formula_id, imprimir_actual) {
        let obj = {
            formula_id: formula_id,
            imprimir_actual: imprimir_actual,
            pagaCuotaModeradora: this.data.pagaCuotaModeradora
        }
        let respuestaPdf = await this.service.post('imprimirMedicamentosPendientesDispensados', obj)

        if(this._snackBar.valError(respuestaPdf))return
        global.visualizarBASE64(respuestaPdf.payload)

    }

    async imprimirMedicamentosPendientesPorDispensar(formula_id, telefono, sw_domicilio, valida_sms) {
        let obj = {
            formula_id: formula_id,
            telefono: telefono,
            sw_domicilio: sw_domicilio,
            valida_sms: valida_sms
        }
        let respuestaPdf = await this.service.post('imprimirMedicamentosPendientesPorDispensar', obj)

        if(this._snackBar.valError(respuestaPdf))return
        if (respuestaPdf.payload.sms && respuestaPdf.payload.sms.error) this._snackBar.open("Error al enviar sms: " + respuestaPdf.payload.sms.error.description, "w")
        global.visualizarBASE64(respuestaPdf.payload.pdf)

    }

    async imprimirMedicamentosDispensados(formula_id, imprimir_actual_o_todo) {
        let obj = {
            formula_id: formula_id,
            imprimir_actual: imprimir_actual_o_todo,
        }
        let respuestaPdf = await this.service.post('imprimirMedicamentosDispensados', obj)
        if(this._snackBar.valError(respuestaPdf))return
        global.visualizarBASE64(respuestaPdf.payload)

    }

    hayArchivosParaSubir() {
        const archivos = this.data.archivos;

        return !!(
            archivos?.boucher ||
            archivos?.derechos ||
            archivos?.formula ||
            archivos?.otro
        );
    }

    async subirDocumentosRepositorio() {
        const parametros = new FormData();

        parametros.append('tipoIdPaciente', this.data.paciente.tipoId);
        parametros.append('pacienteId', this.data.paciente.id);
        parametros.append('numeroFormula', this.formula_id.formula_id);

        parametros.append('boucher', this.data.archivos.boucher);
        parametros.append('derechos', this.data.archivos.derechos);
        parametros.append('formula', this.data.archivos.formula);

        if (this.data.archivos.otro) {
            parametros.append('otro', this.data.archivos.otro);
        }

        let respuesta = await this.service.upload('uploadFile', parametros)

        return respuesta;
    }

    async generarEntrega() {
        this.service.comunicacionesService.showLoader();
        const { formula, paciente, medicamentosTemporales } = this.data || { formula: {}, paciente: {}, medicamentosTemporales: [] };
        var todo_pendiente = (medicamentosTemporales.length == 0) ? '1' : '0';

        var observacion = this.observacion + " No. Formula: " + formula.formula_papel + " Paciente " + paciente.tipoId + paciente.id + " " + paciente.nombre_paciente;

        if (formula.todo_pendiente == 1 || formula.plan_cosmitet) {
            formula.valor_cuota_moderadora = 0
        }

        let obj = {
            usuario_id: "",
            tmp_formula_id: formula.tmp_formula_id,
            observacion: observacion,
            todo_pendiente: todo_pendiente,
            empresa_id: formula.empresa_id,
            centro_utilidad: formula.centro_utilidad,
            bodega: formula.bodega,
            plan: formula.plan,
            tabla_plan: formula.tabla_plan,
            sw_domicilio: this.sw_domicilio_entrega,
            mipres: formula.mipres,
            valor_cuota_moderadora: formula.valor_cuota_moderadora,
            numero_recetario: formula.numero_recetario,
            direccion: this.direccion_domicilio,
            telefono: this.telefono,
            telefono2: this.numero_domicilio,
            observacionDomicilio: this.observacionDomicilio,
            tipoIdPaciente: paciente.tipoId,
            pacienteId: paciente.id,
            tipoDptoId: paciente.tipoDptoId || null,
            tipoMpioId: paciente.tipoMpioId || null,
            barrio: this.barrioSeleccionado
        };


        let respuesta = await this.service.post('generarEntrega', obj)
        console.log(respuesta)
        if (respuesta && !respuesta.error) {
            this.formula_id = { formula_id: respuesta.payload.data.formula_id };
            this._snackBar.open(respuesta.payload.mensaje, 's');

            if (todo_pendiente == '0') {
                await this.imprimirMedicamentosDispensados(respuesta.payload.data.formula_id, false);
            }

            if (respuesta.payload.data.productos.length > 0) {
                await this.imprimirMedicamentosPendientesPorDispensar(
                    respuesta.payload.data.formula_id,
                    this.telefono,
                    this.sw_domicilio_entrega,
                    this.sw_sms
                );
            }

            if (this.hayArchivosParaSubir()) {
                const docsSubidos = await this.subirDocumentosRepositorio();

                if (docsSubidos && docsSubidos.error === true) {
                    this._snackBar.valError(docsSubidos);
                } else {
                    this._snackBar.open("Documentos subidos correctamente.", 's');
                }
            }

            this.service.comunicacionesService.hideLoader();
            this.onClose(respuesta);
        } else {
            this.service.comunicacionesService.hideLoader();
            this._snackBar.valError(respuesta)
        }

    }

    async generarEntregaPendientes() {

        this.service.comunicacionesService.showLoader();
        const { formula, paciente, medicamentosTemporales } = this.data || { formula: {}, paciente: {}, medicamentosTemporales: [] };
        var observacion = this.observacion + " No. Formula: " + formula.formula_papel + " Paciente " + paciente.tipoId + paciente.id + " " + paciente.nombre_paciente;
        let valor_cuota_moderadora = 0;

        // Obtener productos pendientes y determinar si son todos pendientes
        const pendientes = await this.service.get('validaTodoPendiente', { formula_id: this.formula.formula_id });
        const esTodoPendiente = pendientes.payload.every(item => item.todo_pendiente === "1");

        if (esTodoPendiente) {
            valor_cuota_moderadora = this.formula.valor_cuota_moderadora;
            console.log("Es todo pendiente");
        } else {
            console.log("No es todo pendiente");
        }

        // Validar por plan_cosmitet
        if (this.data.plan_cosmitet) {
            valor_cuota_moderadora = 0;
        }

        const todo_pendiente = (this.medicamentosTemporales.length === 0) ? '1' : '0';

        const obj = {
            formula_id: this.formula.formula_id,
            observacion: observacion,
            todo_pendiente: todo_pendiente,
            empresa_id: this.formula.empresa_id,
            centro_utilidad: this.formula.centro_utilidad,
            bodega: this.formula.bodega,
            plan: this.formula.plan_id,
            sw_domicilio: this.sw_domicilio_entrega,
            mipres: this.formula.mipres,
            rango: this.formula.rango,
            valor_cuota_moderadora: valor_cuota_moderadora,
            direccion: this.direccion_domicilio,
            telefono: this.telefono,
            telefono2: this.numero_domicilio,
            observacionDomicilio: this.observacion_domicilio,
            pacienteId: this.formula.paciente_id,
            tipoIdPaciente: this.formula.tipo_id_paciente,
            tipoDptoId: this.formula.tipoDptoId,
            tipoMpioId: this.formula.tipoMpioId,
            domicilio: this.formula.domicilio,
            barrio: this.barrioSeleccionado
        };

        const response = await this.service.post('generarEntregaPendientes', obj);
        console.log("generarEntregaPendientes >>>>> ", response);

        if (this._snackBar.valError(response)) {
            this.service.comunicacionesService.hideLoader();
            return;
        }

        this._snackBar.open("Se realizó la dispensación.", 's');

        // Imprimir medicamentos dispensados - pendiente por terminar
        await this.imprimirMedicamentosPendientesDispensados(this.formula.formula_id, true);

        // Si aún hay pendientes, imprimir reporte
        if (response.payload?.generoPendientes) {
            await this.imprimirMedicamentosPendientesPorDispensar(this.formula.formula_id, this.telefono, this.sw_domicilio_entrega, this.sw_sms)

        }
        this.service.comunicacionesService.hideLoader();
        this.onClose(response);
    }

    validarCampos() {
        if (this.sw_domicilio_entrega == true) {
            if (!this.direccion_domicilio || this.direccion_domicilio == '' || !this.telefono || String(this.telefono).trim().length !== 10 || !this.observacionDomicilio || this.observacionDomicilio == '' || !this.barrioSeleccionado)
                return true;
        } else if (this.sw_domicilio_entrega == false && this.tiene_pendientes) {
            if (!this.telefono || String(this.telefono).trim().length !== 10)
                return true;
        }
        return false;
    }

    onChangeDomicilio() {
        this.sw_domicilio_entrega = !this.sw_domicilio_entrega;
    }

    onChangeSms() {
        this.sw_sms = !this.sw_sms;
    }

    async consultarBarrios(terminoBusqueda) {

        let obj = {
            termino_busqueda: terminoBusqueda.toUpperCase()
        }

        let listaBarrios = await this.service.get('consultarBarrios', obj);
        this.listaBarrios = listaBarrios.payload
        return this.listaBarrios
    }

    async listarMedicamentosBloqueados() {
        let obj = {
            formula_id: this.formula.formula_id || null,
            tmp_formula_id: this.formula.tmp_formula_id || null
        }

        let medicamentosBloqueados = await this.service.get('listarMedicamentosBloqueados', obj);
        this.medicamentosBloqueados = medicamentosBloqueados.payload
        console.log(this.medicamentosBloqueados)
        if (this.medicamentosBloqueados.length > 0) {
            this.sw_domicilio_entrega = false
            this.productosBloqueados = true
        }
        this.inicializarTabla()
        this.ngAfterViewInit()
        this.tabla.resizeTable(200);
    }

    onClose(respuesta = {}) {

        this.dialogRef.close(respuesta);
    }

    ngOnInit(): void {
        this.formula = this.data.formula;
        this.paciente = this.data.paciente;
        this.medicamentosTemporales = this.data.medicamentosTemporales;
        this.tiene_pendientes = this.data.quedan_pendientes
        this.sw_domicilio_entrega = this.tiene_pendientes ? this.formula.sw_domicilio : false;
        this.sw_sms = this.tiene_pendientes ? true : false;
        this.numero_domicilio = this.formula.telefono2 ? this.formula.telefono2 : this.numero_domicilio
        this.telefono = this.formula.telefono ? this.formula.telefono : this.telefono
        this.direccion_domicilio = this.formula.direccion ? this.formula.direccion : this.direccion_domicilio
        console.log("this.medicamentosTemporales >>> ", this.data);

        this.listarMedicamentosBloqueados()
    }

    ngAfterViewInit(): void {
        const item = this.my_table_1.nativeElement;
        new ResizeObserver((entries) => {
            this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
        }).observe(item);
    }

    /********************** INICIA CODIGO TABLA **********************/

    columnas: any = { ...this.tabla.columnas };

    /**
     * Descripcion: funcion encargada de settear los campos de la tabla
     * @returns {void}
    */
    inicializarTabla() {
        let columns: any = [
            { name: 'Medicamento', prop: 'descripcion_prod', porcent: 80 },
            { name: 'Cantidad', prop: 'cantidad_despachada', porcent: 20 },
        ];
        this.columnas.cols = columns;
    }
}
