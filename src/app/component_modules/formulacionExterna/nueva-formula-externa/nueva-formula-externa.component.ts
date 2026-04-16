import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from '../../../helpers_g/tabla';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog } from '@angular/material/legacy-dialog';
import { ListarDiagnosticosComponent } from './diagnostico/listarDiagnosticos.component';
import { AñadirMedicamentosComponent } from './medicamentos/añadirMedicamentos.component';
import { LotesMedicamentosFormuladosExternaComponent } from '../lotes-medicamentos-formulados-externa/lotes-medicamentos-formulados-externa.component';
import { DispensacionRealizarEntregaExternaComponent } from '../dispensacion-realizar-entrega-externa/dispensacion-realizar-entrega-externa.component';
import { NuevoPacienteComponent } from '../nuevo-paciente/nuevo-paciente.component';
import { Router } from "@angular/router";
import { global } from '../../../helpers_g/global';
import { NuevoProfesionalComponent } from '../nuevoProfesional/nuevo-profesional.component';
import { SubirDocumentosComponent } from './subir-documentos/subir-documentos.component';

@Component({
    selector: 'app-nueva-formula-externa',
    templateUrl: './nueva-formula-externa.component.html',
    styleUrls: ['./nueva-formula-externa.component.scss']
})
export class NuevaFormulaExternaComponent implements OnInit {
    /** Datos principales */
    afiliado: any = [];
    nombrePaciente: string = '';
    identificacionPaciente: string = '';
    planPaciente: string = '';
    planSeleccionado: any = {};
    rangoPlanSeleccionado: any = {};
    cuotaModeradora: number = 0;
    nuevaCuotaModeradora: number = 0;
    tipoFormulaSeleccionado: any = '';
    numeroFormula: any;
    numeroRecetario: any = '';
    numeroAutorizacion: any = '';
    tmp_formula_id: string = '';
    formulaHcSeleccionada: any = '';
    profesionalSeleccionado: any = '';
    municipioSeleccionado: any = '';
    fecha: Date;
    fechaAutorizacion: Date;
    formulaHcInicial: any = '';
    ProfesionalInicial: any = '';
    numeroEntregaSeleccionado: any = '';
    fechaActual: Date = new Date();
    archivos: any = {};

    /** Listas y catálogos */
    tiposBusqueda: any = [];
    tipoBusquedaSeleccionado: any = [];
    listaTipoFormula: any = [];
    tiposFormula: any = [];
    listaProfesionales: any = [];
    listaFormulasHc: any = [];
    listaMunicipios: any = [];
    listaTiposPlanes: any = [];
    rangosPlan: any = [];
    numerosEntrega: any = [
        { id: '01' },
        { id: '02' },
        { id: '03' },
        { id: '04' },
        { id: '05' },
        { id: '06' },
        { id: '07' },
        { id: '08' },
        { id: '09' },
        { id: '10' },
        { id: '11' },
        { id: '12' }
    ];;
    listaDiagnosticos: any = [];
    listaMedicamentosSolicitados: any = [];
    listaMedicamentosTmp: any = [];
    listaDispensacionMedicamentosTmp: any = [];

    /** Estado general y banderas */
    loading: boolean = false;
    mostrarFormulario: boolean = false;
    esPacienteHc: boolean = false;
    sw_domicilio: boolean = false;
    swMipress: boolean = false;
    swContingencia: boolean = false;
    habilitarBotonActualizar: boolean = false;
    mostrarBotonMedicamentos: boolean = false;
    mostrarBotonEntrega: boolean = false;
    mostrarSubirDocumentos: boolean = false;

    /** Variables de control */
    identificacion_busqueda: string = '';
    numero_recetario: string = '';
    dataUsuario: any = JSON.parse(localStorage.getItem("data") || '{}');
    idPlanesCosmitet: any = [769, 770, 876, 877, 38, 39, 43, 44, 8, 7, 880, 882, 881, 1044, 1045];
    // idPlanesCosmitet: any = [769, 770, 876, 877, 38, 39, 43, 44, 8, 7, 880, 882, 881, 1032, 1033];
    idPlanesComfenalco: any = [882, 881, 883, 884, 878];
    config = { ctrl: this };
    _global: any = global
    documentosConfig = [
        { key: 'formula', label: 'Fórmula' },
        { key: 'boucher', label: 'Boucher' },
        { key: 'derechos', label: 'Derechos' },
        { key: 'otro', label: 'Otro' },
    ];


    /** Columnas */
    columnsDiagnostico: any = [
        { name: 'Descripción' },
        { name: 'Acción' }
    ];

    /** Métodos de búsqueda */
    buscarProfesionales = (term: string) => this.busqueda(term, 'profesionales');
    buscarMunicipios = (term: string) => this.busqueda(term, 'municipios');
    buscarFormulasHc = (term: string) => this.busqueda(term, 'formulasHc');
    private readonly OPT_CREAR_PROFESIONAL_ID = '__CREAR_PROFESIONAL__'


    constructor(
        private service: FormulacionExternaService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public dialog: MatDialog,
        private router: Router
    ) { }


    asignar(model: string, event: any) {
        console.log(`asignar: \n model: ${model} \n event: ${event} `);
        console.log(event)
        this[model] = event;
    }

    onChangeDomicilio(event: Event) {
        this.sw_domicilio = !this.sw_domicilio;
    };

    onChangeMipress(event: Event) {
        this.swMipress = !this.swMipress;
    };

    onChangeContingencia(event: Event) {
        this.swContingencia = !this.swContingencia;
    };

    async onProfesionalChange(item: any) {
        if (item?.id === this.OPT_CREAR_PROFESIONAL_ID || item?.__isCreate) {
            await this.nuevoProfesional(item.termino);
            return;
        }

        this.asignar('profesionalSeleccionado', item);
    }

    actualizarCuotaModeradora(rangoSeleccionado: any) {
        this.cuotaModeradora = rangoSeleccionado.valor_cuota_moderadora;
        console.log('Cuota moderadora actualizada:', this.cuotaModeradora);
    }


    habilitarXpaciente() {
        return (this.afiliado.length == 0) ? true : false;
    }

    buildCrearProfesionalOption(term) {
        const t = (term || '').trim().toUpperCase();
        return {
            id: this.OPT_CREAR_PROFESIONAL_ID,
            descripcion: `Crear profesional "${t}"`,
            termino: t,
            __isCreate: true
        };
    }

    async getTiposDocumentos(){
        let tiposDocumentos = await this.service.getTiposDocumentos();
        this.tiposBusqueda = [...this.tiposBusqueda, ...tiposDocumentos];
        this.tipoBusquedaSeleccionado = this.tiposBusqueda[1];
    }

    async listarPlanes() {
        let listadoPlanes = await this.service.get('listarTiposPlanes', {});
        if (this._snackBar.valError(listadoPlanes)) return;
        this.listaTiposPlanes = listadoPlanes.payload;
        this.listaTiposPlanes.push({ plan_id: 0, descripcion: 'COSMITET' });
    }

    async listarTipoFormula() {
        let listaTipoFormula = await this.service.getHC('listarTipoFormula', {});
        console.log("listaTipoFormula >>>>>>>>>>>>> ", listaTipoFormula);
        if (this._snackBar.valError(listaTipoFormula)) return;
        this.listaTipoFormula = listaTipoFormula.payload;
    }

    async listarRangos() {
        let listaRangos = await this.service.get('obtenerRangos', {});
        console.log(listaRangos)
        if (this._snackBar.valError(listaRangos)) return;
        this.rangosPlan = listaRangos.payload;
        console.log(this.rangosPlan)

    }

    async listarTiposPlanes() {
        let listarTiposPlanes = await this.service.get('listarTiposPlanes', {});

        if (this._snackBar.valError(listarTiposPlanes)) return;
        this.rangosPlan = listarTiposPlanes.payload;
        console.log(this.rangosPlan)

    }

    validarCamposCabecera() {
        let errores = [];

        // Validar que los campos requeridos no estén vacíos
        if (!this.fecha) {
            errores.push("El campo 'fecha' está vacío.");
        }
        if (
            !this.numeroFormula ||
            !/^\d+$/.test(this.numeroFormula.toString()) ||
            this.numeroFormula.toString().length < 4 ||
            this.numeroFormula.toString().length > 14
        ) {
            errores.push("El campo 'Número de Fórmula' debe contener solo números y tener entre 4 y 14 dígitos.");
        }
        if (!this.numeroEntregaSeleccionado) {
            errores.push("Seleccione el numero de entrega.");
        }
        if (!this.tipoFormulaSeleccionado) {
            errores.push("El campo 'Tipo de Fórmula' está vacío.");
        }
        if (!this.numeroRecetario && this.tipoFormulaSeleccionado.id == '11') {
            errores.push("El campo 'Número de Recetario' está vacío.");
        }
        if (this.planSeleccionado.plan_id != '0' && !this.rangoPlanSeleccionado) {
            errores.push("El campo 'Rango del Plan' está vacío.");
        }
        if (!this.profesionalSeleccionado) {
            errores.push("El campo 'Profesional' está vacío.");
        }

        if (this.esPacienteHc && !this.formulaHcSeleccionada) {
            errores.push("El campo 'Formula Cosmitet' está vacío.");
        }

        // Si mipress es true
        if (this.swMipress && !this.numeroAutorizacion) {
            errores.push("El campo 'Número de Autorización' es obligatorio cuando Mipress está activado.");
        }

        if (this.swMipress && (this.nuevaCuotaModeradora === null || this.nuevaCuotaModeradora === undefined)) {
            errores.push("Diligencie el valor de la cuotra Mipress.");
        }

        // Mostrar errores en el snackBar si existen
        if (errores.length > 0) {
            errores.forEach(error => {
                this._snackBar.valError({ error: true, msg: error });
            });
            return false;
        }

        return true;
    }

    async buscarAfiliado() {
        try {
            await this.reiniciarVariablesUI()
            await this.obtenerAfiliado();
            let existeFormulaTmp: any = await this.obtenerFormulaExternaTmp();
            if (existeFormulaTmp) {
                await this.obtenerDiagnosticosTmp();
                await this.obtenerMedicamentosTmp();
                await this.obtenerDispensacionMedicamentosTmp();
            } else {
                this._snackBar.open('No se encontraron formulas temporales para este paciente', "w");
            }

        } catch (err) {
            console.log(err)
        }
    }


    async obtenerAfiliado() {

        const planIdSeleccionado = Number(this.planSeleccionado.plan_id);

        var obj = {
            tipo_busqueda: this.tipoBusquedaSeleccionado.id,
            identificacion: this.identificacion_busqueda,
            ...this.planSeleccionado
        }


        let obtenerAfiliado = await this.service.get('obtenerAfiliado', obj);
        console.log("obtenerAfiliado >>>>>> ", obtenerAfiliado);
        if (this._snackBar.valError(obtenerAfiliado)) throw new Error('valError obtenerAfiliado');

        if (obtenerAfiliado.payload[0].estado_afiliado_id == 'RE') {
            this._snackBar.open('Afiliado en estado retirado', "e");
            throw new Error('valError obtenerAfiliado');
        }
        this.afiliado = obtenerAfiliado.payload[0];
        // this.afiliado[0].identificacion = this.afiliado[0].tipo_id_paciente + " " + this.afiliado[0].paciente_id;
        //this.afiliado[0].nombre_completo = this.afiliado[0].nombres + ' ' + this.afiliado[0].apellidos;
        this.esPacienteHc = this.idPlanesCosmitet.includes(Number(this.afiliado.plan_atencion));
        this.mostrarSubirDocumentos = this.idPlanesComfenalco.includes(Number(this.afiliado.plan_atencion));

        this.nombrePaciente = this.afiliado.nombres + ' ' + this.afiliado.apellidos;
        this.identificacionPaciente = this.afiliado.tipo_id_paciente + " " + this.afiliado.paciente_id;
        this.planPaciente = this.afiliado.plan_descripcion

        let resultado = this.rangosPlan.find(item => item.rango_id === this.afiliado.rango);

        this.cuotaModeradora = resultado ? parseFloat(resultado.valor_cuota_moderadora) : null;
        this.rangoPlanSeleccionado = this.rangosPlan.find(item => item.rango_id === this.afiliado.rango);
        this.sw_domicilio = false;
        this.fecha = new Date();
        this.mostrarFormulario = true;

    }

    reiniciarVariablesUI() {
        // Datos base
        this.tmp_formula_id = null;
        this.numeroFormula = null;
        this.fecha = null;
        this.fechaAutorizacion = null;

        // Selects
        this.tipoFormulaSeleccionado = '';
        this.profesionalSeleccionado = '';
        this.municipioSeleccionado = '';
        this.rangoPlanSeleccionado = '';
        this.numeroEntregaSeleccionado = '';

        // Listas
        this.listaDiagnosticos = [];
        this.listaMedicamentosTmp = [];
        this.listaDispensacionMedicamentosTmp = [];

        // Flags / campos
        this.cuotaModeradora = 0;
        this.nuevaCuotaModeradora = 0;
        this.sw_domicilio = false;
        this.swContingencia = false;
        this.swMipress = false;
        this.numeroRecetario = null;
        this.numeroAutorizacion = null;
        this.formulaHcInicial = null;
        this.ProfesionalInicial = null;

        this.mostrarBotonMedicamentos = false;
        this.mostrarBotonEntrega = false;
        this.habilitarBotonActualizar = false;
    }

    async obtenerFormulaExternaTmp() {

        let obj = {
            paciente_id: this.afiliado.paciente_id,
            tipo_id_paciente: this.afiliado.tipo_id_paciente,
            fecha_inicial: null,
            fecha_final: null
        }

        let obtenerFormulaExternaTmp = await this.service.get('obtenerFormulaExternaTmp', obj)
        if (obtenerFormulaExternaTmp.payload.length == 0) {
            this._snackBar.open(`No se encontró temporal para este paciente.`, 'w')
            return false
        }
        let formulaExternaTmp = obtenerFormulaExternaTmp.payload[0]

        this.fecha = new Date(formulaExternaTmp.fecha_formula)
        this.fechaAutorizacion = new Date(formulaExternaTmp.fecha_formula)
        this.asignar('fecha', new Date(formulaExternaTmp.fecha_formula));

        this.tipoFormulaSeleccionado = this.listaTipoFormula.find(
            x => x.id == formulaExternaTmp.tipo_formula
        );
        this.profesionalSeleccionado = {
            tipo_id_tercero: formulaExternaTmp.tipo_id_tercero,
            id: formulaExternaTmp.tercero_id,
            descripcion: `${formulaExternaTmp.nombre_profesional} - ${formulaExternaTmp.tipo_profesional}`
        }
        this.municipioSeleccionado = {
            tipo_pais_id: formulaExternaTmp.tipo_pais_id || null,
            tipo_dpto_id: formulaExternaTmp.tipo_dpto_id || null,
            id: formulaExternaTmp.tipo_mpio_id || null,
        }

        this.rangoPlanSeleccionado = this.rangosPlan.find(
            x => x.rango_id == formulaExternaTmp.rango
        );
        this.cuotaModeradora = parseFloat(formulaExternaTmp.valor_cuota_moderadora)
        this.sw_domicilio = formulaExternaTmp.sw_domicilio
        this.swContingencia = formulaExternaTmp.contingencia
        this.numeroRecetario = formulaExternaTmp.numeroRecetario
        this.swMipress = formulaExternaTmp.mipres
        this.numeroAutorizacion = formulaExternaTmp.numero_autorizacion
        this.nuevaCuotaModeradora = this.swMipress ? Number(formulaExternaTmp.valor_cuota_moderadora) : 0
        this.tmp_formula_id = formulaExternaTmp.tmp_formula_id
        this.numeroFormula = formulaExternaTmp.tmp_formula_papel

        this.numeroEntregaSeleccionado = this.numerosEntrega.find(
            x => x.id == formulaExternaTmp.numero_entrega
        );

        this.formulaHcInicial = formulaExternaTmp.numero_formula_hc
        this.ProfesionalInicial = this.profesionalSeleccionado.descripcion || null
        this.habilitarBotonActualizar = true

        return true
    }

    async guardarFormulaExternaTmp() {
        //VERIFICACON DE CAMPOS
        let camposCompletos = this.validarCamposCabecera()
        var existeFormula = false

        if (camposCompletos) {

            let objExisteTmp = {
                tipo_id_paciente: this.tipoBusquedaSeleccionado.id,
                paciente_id: this.identificacion_busqueda,
                formula_papel: this.numeroFormula,
                numero_entrega: this.numeroEntregaSeleccionado.id
            }


            let objCabecera = {
                formula_papel: this.numeroFormula,
                numero_entrega: this.numeroEntregaSeleccionado.id,
                empresa_id: this.dataUsuario.empresa_id,
                centro_utilidad: this.dataUsuario.centro_utilidad_id,
                bodega: this.dataUsuario.bodega_id,
                fecha_formula: this.fecha,
                fecha_registro_autorizacion: this.fechaAutorizacion || null,
                tipo_formula: this.tipoFormulaSeleccionado.id,
                tipo_id_tercero: this.profesionalSeleccionado.tipo_id_tercero,
                tercero_id: this.profesionalSeleccionado.id,
                tipo_id_paciente: this.afiliado.tipo_id_paciente,
                paciente_id: this.afiliado.paciente_id,
                plan_id: this.afiliado.plan_atencion,
                rango: this.planSeleccionado.plan_id == 0 ? 0 : (this.swMipress ? 0 : this.rangoPlanSeleccionado.rango_id),
                tipo_afiliado_id: this.afiliado.tipo_afiliado_id,
                tipo_pais_id: this.municipioSeleccionado.tipo_pais_id ? this.municipioSeleccionado.tipo_pais_id : null,
                tipo_dpto_id: this.municipioSeleccionado.tipo_dpto_id ? this.municipioSeleccionado.tipo_dpto_id : null,
                tipo_mpio_id: this.municipioSeleccionado.id ? this.municipioSeleccionado.id : null,
                sw_domicilio: this.sw_domicilio,
                contingencia: this.swContingencia,
                numero_recetario: this.numeroRecetario ? this.numeroRecetario : null,
                mipres: this.swMipress,
                numero_autorizacion: this.numeroAutorizacion ? this.numeroAutorizacion : null,
                usuario_id: this.dataUsuario.usuario_id,
                valor_cuota_moderadora: this.swMipress ? this.nuevaCuotaModeradora : this.cuotaModeradora,
                numero_formula_hc: this.formulaHcSeleccionada ? this.formulaHcSeleccionada.descripcion : null
            }

            let respuestaConsulta = await this.service.get('consultaExisteFormulaTmp', objExisteTmp)
            existeFormula = respuestaConsulta.payload

            if (!this.tmp_formula_id) {
                if (existeFormula) {
                    this._snackBar.open(`Este formula ya existe en temporales`, 'w')
                    return
                }


                let response = await this.service.post('insertarFormulaTmp', objCabecera)
                console.log(response)

                if (this._snackBar.valError(response)) return
                else {
                    this.tmp_formula_id = response.payload.tmp_formula_id[0].tmp_formula_id
                    this.habilitarBotonActualizar = true
                    console.log(`Se ha guardado el temporal correctamente `, this.tmp_formula_id)
                    this._snackBar.open(`Se ha guardado el temporal correctamente`)
                }
            } else {


                const objCabeceraConTmpId = {
                    ...objCabecera,
                    tmp_formula_id: this.tmp_formula_id
                };

                console.log("OBJ CUANDO SE ENVÍA", objCabeceraConTmpId)

                let response = await this.service.post('actualizarFormulaTmp', objCabeceraConTmpId)
                console.log(response)

                if (this._snackBar.valError(response)) return
                else {
                    this.habilitarBotonActualizar = true
                    console.log(`Se ha guardado el temporal correctamente `, this.tmp_formula_id)
                    this._snackBar.open(`Se ha actualizado el temporal correctamente`)
                }

            }
        }

    }

    async busqueda(terminoBusqueda, tipoBusqueda) {
        var obj = {}

        if (tipoBusqueda == "profesionales") {
            const term = (terminoBusqueda || '').trim();
            obj = {
                termino_busqueda: terminoBusqueda.toUpperCase()
            }

            let listaProfesionales = await this.service.get('obtenerProfesionales', obj);
            let lista = listaProfesionales.payload

            const minLen = 3;
            if (term.length >= minLen && lista.length === 0) {
                this.listaProfesionales = [this.buildCrearProfesionalOption(term)];
            } else {
                this.listaProfesionales = lista;
            }

            return this.listaProfesionales;
        } else if (tipoBusqueda == "municipios") {
            obj = {
                termino_busqueda: terminoBusqueda.toUpperCase(),
            }

            let listaMunicipios = await this.service.get('obtenerMunicipios', obj);
            this.listaMunicipios = listaMunicipios.payload
            return this.listaMunicipios;
        } else if (tipoBusqueda == "formulasHc") {

            obj = {
                termino_busqueda: terminoBusqueda,
                tipo_id_paciente: this.tipoBusquedaSeleccionado.id,
                paciente_id: this.identificacion_busqueda
            }
            console.log(obj)
            let listaFormulasHc = await this.service.get('obtenerFormulasHc', obj);
            this.listaFormulasHc = listaFormulasHc.payload
            return this.listaFormulasHc

        }

    }

    habilitarBotonMedicamentos() {
        this.mostrarBotonMedicamentos = this.listaDiagnosticos.length > 0 ? true : false;
    }

    async obtenerDiagnosticosTmp() {
        let obj = {
            tmp_formula_id: this.tmp_formula_id
        }

        let diagnosticosTmp = await this.service.get('obtenerDiagnosticosFormulaTmp', obj)

        if (this._snackBar.valError(diagnosticosTmp)) return;
        else this.listaDiagnosticos = diagnosticosTmp.payload

        this.habilitarBotonMedicamentos()
    }

    async obtenerMedicamentosTmp() {
        let obj = {
            tmp_formula_id: this.tmp_formula_id
        }

        let medicamentosTmp = await this.service.get('obtenerMedicamentosTmp', obj)

        if (this._snackBar.valError(medicamentosTmp)) return;
        else {
            this.listaMedicamentosTmp = medicamentosTmp.payload
            this.inicializarTabla();
        }
    }

    async obtenerDispensacionMedicamentosTmp() {
        let obj = {
            tmp_formula_id: this.tmp_formula_id
        }

        let medicamentosTmp = await this.service.get('obtenerDispensacionMedicamentosTmp', obj)

        if (this._snackBar.valError(medicamentosTmp)) return;
        else {
            this.listaDispensacionMedicamentosTmp = medicamentosTmp.payload
            this.mostrarBotonEntrega = this.listaDispensacionMedicamentosTmp ? true : false;
            this.inicializarTablaMedicamentosDespachados()
        }
    }


    async buscarDiagnostico() {

        let data = {
            formula_id: this.tmp_formula_id,
            tipo_id_paciente: this.afiliado.tipo_id_paciente,
            id_paciente: this.afiliado.paciente_id
        }

        const dialogRef = this.dialog.open(ListarDiagnosticosComponent, {
            maxWidth: 'none !important',
            width: '40%',
            disableClose: true,
            data: data
        });
        dialogRef.afterClosed().subscribe(async result => {
            console.log()
            this.obtenerDiagnosticosTmp()
        })
    }

    async buscarMedicamentos() {

        let data = {
            tmp_formula_id: this.tmp_formula_id,
            formula_id: this.numeroFormula,
            tipo_id_paciente: this.afiliado.tipo_id_paciente,
            id_paciente: this.afiliado.paciente_id
        }

        const dialogRef = this.dialog.open(AñadirMedicamentosComponent, {
            maxWidth: 'none !important',
            width: '85%',
            disableClose: false,
            data: data
        });
        dialogRef.afterClosed().subscribe(async result => {
            console.log()
            this.obtenerMedicamentosTmp()

            this.obtenerDispensacionMedicamentosTmp()
        })
    }

    async obtenerLotes(producto) {
        var data = {
            tmp_formula_id: this.tmp_formula_id,
            producto: producto,
            tipo_id_paciente: this.afiliado.tipo_id_paciente,
            paciente_id: this.afiliado.paciente_id,
        }

        console.log(" obtenerLotes(row) >>>>>>>> ", data);
        const dialogRef = this.dialog.open(LotesMedicamentosFormuladosExternaComponent, {
            data: data,
            maxWidth: '95vw',
            maxHeight: '95vh',
            width: '90%',
            disableClose: false,
            hasBackdrop: false,
            panelClass: 'child-modal'
        });
        dialogRef.afterClosed().subscribe(async result => {
            this.obtenerMedicamentosTmp()

            this.obtenerDispensacionMedicamentosTmp()
        })
    }

    async subirDocumentos() {

        let data = {
        }

        const dialogRef = this.dialog.open(SubirDocumentosComponent, {
            maxWidth: 'none !important',
            width: '35%',
            disableClose: true,
            data: data
        });
        dialogRef.afterClosed().subscribe(async result => {
            console.log(result)
            if (result.success == true) {
                this.archivos = result.files
                console.log(this.archivos)
            }
        })
    }

    async eliminarDiagnostico(row) {

        let obj = {
            tmp_formula_id: this.tmp_formula_id,
            diagnostico_id: row.id
        }

        let eliminarDiagnostico = await this.service.post('eliminarDiagnosticoTmp', obj)
        if (this._snackBar.valError(eliminarDiagnostico)) return;
        this.habilitarBotonMedicamentos()
        this.obtenerDiagnosticosTmp()
    }

    async eliminarDispensacionMedicamentoTmp(row) {
        console.log("row en eliminarDispensacionMedicamentoTmp >>> ", row);

        let listaMedicamentosTemporales = await this.service.post('eliminarDispensacionMedicamentoTmp', { esm_dispen_tmp_id: row.esm_dispen_tmp_id });
        console.log(" eliminarDispensacionMedicamentoTmp >>>>> ", listaMedicamentosTemporales);
        if (this._snackBar.valError(listaMedicamentosTemporales)) return;
        this._snackBar.open("se elimino el temporal sastifactoriamente", "s");
        // this.listarMedicamentosPendientesPorDispensar();
        this.obtenerMedicamentosTmp();
        this.obtenerDispensacionMedicamentosTmp();
    }

    async eliminarMedicamentoTmp(row) {
        console.log("row en eliminarMedicamentoTmp >>> ", row);

        let listaMedicamentosTemporales = await this.service.post('eliminarMedicamentoTmp', { fe_medicamento_id: row.fe_medicamento_id });
        console.log(" eliminarMedicamentoTmp >>>>> ", listaMedicamentosTemporales);
        if (this._snackBar.valError(listaMedicamentosTemporales)) return;
        this._snackBar.open("se elimino el temporal sastifactoriamente", "s");
        // this.listarMedicamentosPendientesPorDispensar();
        this.obtenerMedicamentosTmp();
        this.obtenerDispensacionMedicamentosTmp();
    }

    eliminarDocumento(key: string) {
        if (this.archivos) {
            this.archivos[key] = null;
        }
    }


    async marcar(row) {

        console.log("MARCADO ANTES DE CAMBIO: ", row.sw_marcado)
        let sw_marcado = row.sw_marcado == 0 ? 1 : 0;

        console.log("MARCADO LUEGO DE CAMBIO: ", sw_marcado)
        let respuesta = await this.service.post('marcarMedicamento', { fe_medicamento_id: row.fe_medicamento_id, sw_marcado: sw_marcado });
        console.log(" marcarMedicamento >>>>> ", respuesta.payload);
        if (this._snackBar.valError(respuesta)) return;

        if (sw_marcado == 1) {
            this._snackBar.open("se marcó el medicamento sastifactoriamente", "s");
        }
        else {
            this._snackBar.open("se desmarcó el medicamento sastifactoriamente", "s");
        }

        // this.listarMedicamentosPendientesPorDispensar();
        this.obtenerMedicamentosTmp();
    }


    async realizarEntrega() {

        let formula = {
            plan_cosmitet: this.planSeleccionado.plan_id == 0 ? true : false,
            usuario_id: this.dataUsuario.usuario_id,
            tmp_formula_id: this.tmp_formula_id,
            formula_papel: this.numeroFormula,
            empresa_id: this.dataUsuario.empresa_id,
            centro_utilidad: this.dataUsuario.centro_utilidad_id,
            bodega: this.dataUsuario.bodega_id,
            plan: this.planSeleccionado.plan_id,
            tabla_plan: this.planSeleccionado.nombre_tbl,
            sw_domicilio: this.sw_domicilio,
            mipres: this.swMipress,
            valor_cuota_moderadora: this.swMipress ? this.nuevaCuotaModeradora : this.cuotaModeradora,
            numero_recetario: this.numeroRecetario ? this.numeroRecetario : null,
            telefono: this.afiliado.telefono || null,
            telefono2: this.afiliado.telefono2 || null,
            direccion: this.afiliado.residencia_direccion || null
        }

        let paciente = {
            tipoId: this.afiliado.tipo_id_paciente,
            id: this.afiliado.paciente_id,
            nombre_paciente: this.nombrePaciente
        }

        const quedan_pendientes = this.listaMedicamentosTmp.some(
            p => Number(p.cantidad_pendiente) > 0
        );

        var data = {
            formula: formula,
            paciente: paciente,
            quedan_pendientes: quedan_pendientes,
            medicamentosTemporales: this.listaDispensacionMedicamentosTmp,
            archivos: this.archivos
        }

        const dialogRef = this.dialog.open(DispensacionRealizarEntregaExternaComponent, {
            data: data,
            maxWidth: 'none !important',
            width: '35%',
            disableClose: true,
        });


        dialogRef.afterClosed().subscribe(async result => {
            console.log("RESULTADO PARA SABER COMO CERRAR LA MODAL", result)
            if (result.error == false) {
                this.volver()
            }
        })

    }

    nuevoPaciente() {
        const dialogRef = this.dialog.open(NuevoPacienteComponent, {
            maxWidth: 'none !important',
            width: '47%',
            disableClose: true,
        });

    }

    nuevoProfesional(termino) {
        const dialogRef = this.dialog.open(NuevoProfesionalComponent, {
            data: { termino: termino },
            maxWidth: 'none !important',
            width: '35%',
            disableClose: true,
        });

        dialogRef.afterClosed().subscribe(async result => {
            console.log(result)
            this.profesionalSeleccionado = {
                tipo_id_tercero: result.tipoId || null,
                id: result.numeroDocumento || null,
                descripcion: `${result.nombreCompleto} - ${result.tipoProfesionalDescripcion}` || null
            }
        })
    }

    volver() {
        const ruta = 'formulacionExterna/FormulacionExterna';
        this.router.navigate([ruta]);
    }


    ngOnInit(): void {
        this.listarRangos();
        this.getTiposDocumentos();
        this.listarTipoFormula();
        this.listarPlanes()


        this.inicializarTabla();
        this.inicializarTablaMedicamentosDespachados()
    }


    // ----------------------------------------------------------------------------------------------------------
    // --------------------------------------  TABLA  --------------------------------------
    // ----------------------------------------------------------------------------------------------------------
    columnsMedicamentosTmp: any = { ...this.tabla.columnas };
    columnsDispensacionMedicamentosTmp: any = { ...this.tabla.columnas };

    inicializarTabla() {
        let columns: any = [];

        columns = [
            { name: 'CODIGO', prop: 'codigo_producto', width: 250 },
            { name: 'MEDICAMENTO', prop: 'molecula', width: 700 },
            { name: 'CANTIDAD', prop: 'cantidad', width: 200 },
            { name: 'DESPACHADO', prop: 'cantidad_despachada', width: 200 },
            { name: 'PENDIENTE', prop: 'cantidad_pendiente', width: 200 },
            { name: 'OPCIONES', prop: 'dft_action', width: 200 },
        ];

        this.columnsMedicamentosTmp.cols = columns;

    }

    inicializarTablaMedicamentosDespachados() {
        let columns: any = [];

        columns = [
            { name: 'CODIGO', prop: 'codigo_producto', width: 250 },
            { name: 'MEDICAMENTO', prop: 'descripcion_prod', width: 700 },
            { name: 'CANTIDAD', prop: 'cantidad_despachada', width: 200 },
            { name: 'FECHA VENCIMIENTO', prop: 'fecha_vencimiento', width: 200 },
            { name: 'LOTE', prop: 'lote', width: 200 },
            { name: 'OPCIONES', prop: 'dft_action', width: 200 },
        ];

        this.columnsDispensacionMedicamentosTmp.cols = columns;

    }
}
