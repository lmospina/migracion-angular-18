import { Component, Inject, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import Tabla from 'src/app/helpers_g/tabla';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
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

    formula: any = [];
    paciente: any = [];
    medicamentosTemporales: any = [];
    listaTipoFormula: any = [];
    listaBarrios: any = [];
    medicamentosBloqueados: any = [];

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
            imprimir_actual: imprimir_actual
        }
        let pdf = await this.service.post('imprimirMedicamentosPendientesDispensados', obj)
    }

    async imprimirMedicamentosPendientesPorDispensar(formula_id, telefono, sw_domicilio) {
        let obj = {
            formula_id: formula_id,
            telefono: telefono,
            sw_domicilio: sw_domicilio
        }
        let pdf = await this.service.post('imprimirMedicamentosPendientesPorDispensar', obj)
    }

    async imprimirMedicamentosDispensados(formula_id, imprimir_actual_o_todo) {
        let obj = {
            formula_id: formula_id,
            imprimir_actual: imprimir_actual_o_todo
        }
        let pdf = await this.service.post('imprimirMedicamentosDispensados', obj)
    }

    async generarEntrega() {

        const { formula, paciente, medicamentosTemporales } = this.data || { formula: {}, paciente: {}, medicamentosTemporales: [] };
        var todo_pendiente = (medicamentosTemporales.length == 0) ? '0' : '1';

        var observacion = observacion + " No. Formula: " + formula.formula_papel + " Paciente " + paciente.tipoId + paciente.id + " " + paciente.nombre + " " + paciente.apellido;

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
            sw_domicilio: formula.sw_domicilio,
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

        console.log("OBJ ANTES DE ENVIAR", obj)
        let respuesta = await this.service.post('generarEntrega', obj)
        console.log(respuesta)
        if (respuesta && !respuesta.error) {
            if (!this.data.todo_pendiente) {
                this.imprimirMedicamentosDispensados(respuesta.data.formula_id, true);
            }

            if (respuesta.data.generoPendientes) {
                this.imprimirMedicamentosPendientesPorDispensar(
                    respuesta.data.formula_id,
                    this.telefono,
                    this.data.sw_domicilio
                );
            }

            this.formula_id = { formula_id: respuesta.data.formula_id };
        } else {
            this._snackBar.valError(respuesta)
        }
        //this.onClose(response.payload); cerrar modal de entrega
    }

    async generarEntregaPendientes() {

        this.service.comunicacionesService.showLoader();
        let observacion = this.observacion + " No. Formula: " + this.formula.formula_papel + " Paciente " + this.paciente.tipoId + this.paciente.id + " " + this.paciente.nombre_paciente;
        let valor_cuota_moderadora = 0;

        // Obtener productos pendientes y determinar si son todos pendientes
        const pendientes = await this.service.get('validaTodoPendiente', this.formula.formula_id);
        const esTodoPendiente = pendientes.every(item => item.todo_pendiente === "1");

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
            sw_domicilio: this.formula.sw_domicilio,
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

        if (this._snackBar.valError(response)) return;

        this._snackBar.open("Se realizó la dispensación.", 's');

        // Imprimir medicamentos dispensados - pendiente por terminar
        this.imprimirMedicamentosPendientesDispensados(this.formula.formula_id, true);

        // Si aún hay pendientes, imprimir reporte
        if (response.data?.generoPendientes) {
            const resultado = await this.service.post('imprimirMedicamentosPendientesPorDispensar', {
                formula_id: this.formula.formula_id,
                telefono: this.numero_domicilio,
                sw_domicilio: this.formula.sw_domicilio
            });

            //this.visualizarReporte(`/reports/${resultado.listar_medicamentos_pendientes.nombre_pdf}`, resultado.listar_medicamentos_pendientes.nombre_pdf, "_blank");
        }

        //this.onClose(response.payload); cerrar modal de entrega
    }




    // async generarEntregaPendientes() {

    //     // let paciente = this.data.paciente;
    //     //     var observacionEntrega = observacionEntrega + " No. Formula: " + this.data.formula_papel + " Paciente " + paciente.tipoId + paciente.id + " " + paciente.nombre + " " + paciente.apellido;
    //     //     let valor_cuota_moderadora = 0

    //     //     let responseTodoPendiente = await this.service.get('validaTodoPendiente',this.data.formula_id)

    //     this.service.comunicacionesService.showLoader();

    //     var todo_pendiente = (this.medicamentosTemporales.length == 0) ? 1 : 0;
    //     var observacion = this.observacion + " No. Formula: " + this.formula.formula_papel + " Paciente " + this.formula.tipo_id_paciente + this.formula.paciente_id + " " + this.formula.nombre_paciente;


    //     var obj = {
    //         formula_id: this.formula.formula_id,
    //         observacion: observacion,
    //         todo_pendiente: todo_pendiente,
    //         plan: this.formula.plan_id,
    //         direccion: this.direccion_domicilio,
    //         telefono: this.numero_domicilio,
    //         observacionDomicilio: this.observacion_domicilio,
    //         pacienteId: this.formula.paciente_id,
    //         tipoDptoId: this.formula.tipoDptoId,
    //         tipoMpioId: this.formula.tipoMpioId,
    //         sw_domicilio_entrega: this.formula.sw_domicilio_entrega,
    //         domicilio: this.sw_domicilio_entrega,
    //     }


    //     let generarEntregaPendientes = await this.service.post('generarEntregaPendientes', obj);
    //     console.log(" generarEntregaPendientes >>>>> ", generarEntregaPendientes);
    //     if (this._snackBar.valError(generarEntregaPendientes)) return;
    //     this._snackBar.open("se realizo la dispensacion.", 's')


    //     this.service.comunicacionesService.hideLoader();
    //     this.onClose(1, generarEntregaPendientes.payload);

    // }

    validarCampos() {
        if (this.sw_domicilio_entrega == true) {
            if (!this.direccion_domicilio || !this.numero_domicilio || this.direccion_domicilio == '' || this.numero_domicilio == '')
                return true;
        } else {
            if (!this.telefono || !this.numero_domicilio || String(this.telefono).trim().length !== 10)
                return true;
        }
        return false;
    }

    onChangeDomicilio() {
        this.sw_domicilio_entrega = !this.sw_domicilio_entrega;
        console.log(this.sw_domicilio_entrega)
    }

    async consultarBarrios(terminoBusqueda) {

        console.log("ENTRA A BARRIOS")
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

    onClose(tipo = 0, dispensacion = null) {

        this.dialogRef.close({ tipo });
    }

    ngOnInit(): void {
        this.formula = this.data.formula;
        this.paciente = this.data.paciente;
        this.medicamentosTemporales = this.data.medicamentosTemporales;
        this.sw_domicilio_entrega = this.formula.sw_domicilio;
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
