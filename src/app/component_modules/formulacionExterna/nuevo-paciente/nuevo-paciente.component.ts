import { Component, Inject, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import Tabla from 'src/app/helpers_g/tabla';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { global } from '../../../helpers_g/global';

@Component({
    selector: 'app-nuevo-paciente',
    templateUrl: './nuevo-paciente.component.html',
    styleUrls: ['./nuevo-paciente.component.scss']
})
export class NuevoPacienteComponent implements OnInit {

    paciente: any = {
        planAtencion: null,
        tipoId: null,
        numeroDocumento: null,
        primerNombre: null,
        segundoNombre: null,
        primerApellido: null,
        segundoApellido: null,
        fechaNacimiento: null,
        sexo: null,
        zonaResidencia: null,
        direccionResidencia: null,
        estrato: null,
        telefonoResidencia: null,
        celular: null,
        estadoCivil: null,
        rangoId: null,
        tipoAfiliado: null,
        bodega: null,
        departamentoId: null,
        municipioId: null,
        subplan: null,
        convenio: null,
        planAtencionInicial: null,
        tipoIdInicial: null
    };

    planesAtencion = [];
    tiposId = [];
    sexos = [];
    zonas = [];
    estadosCiviles = [];
    rangos = [];
    tiposAfiliado = [];
    bodegas = [];
    departamentos = [];
    municipios = [];
    estratos = [];
    subplanes = [];
    habilitarCampos = false
    _global: any = global
    pacienteExistente: boolean = false


    dataUsuario: any = JSON.parse(localStorage.getItem("data") || '{}');

    private camposObligatoriosPaciente = [
        ['tipoId', 'Tipo de identificación'],
        ['numeroDocumento', 'Número de documento'],
        ['planAtencion', 'Plan de afiliación'],
        ['fechaNacimiento', 'Fecha de nacimiento'],
        ['primerNombre', 'Primer nombre'],
        ['primerApellido', 'Primer apellido'],
        ['sexo', 'Sexo'],
        ['direccionResidencia', 'Dirección de residencia'],
        ['celular', 'Celular'],
        ['rangoId', 'Rango'],
        ['bodega', 'Bodega'],
        ['departamentoId', 'Departamento'],
        ['municipioId', 'Municipio']
    ];

    constructor(
        private service: FormulacionExternaService,
        private _snackBar: SnackBarService,
        private dialogRef: MatDialogRef<NuevoPacienteComponent>,
    ) { }


    asignar(model: string, event: any) {
        console.log(`asignar: \n model: ${model} \n event: ${event} `);
        this[model] = event;
    }

    onChangeDepartamento(value) {
        this.obtenerMunicipios(value)
    }

    async guardarPaciente() {

        if (!this.validarCamposPaciente()) return;
        if (this.pacienteExistente) {
            let respuestaActualizar = await this.service.post('actualizarPaciente', this.paciente)
            if (this._snackBar.valError(respuestaActualizar)) return;
            this._snackBar.open(respuestaActualizar.payload.msg, 's')
        } else {
            let respuestaCrear = await this.service.post('insertarPaciente', this.paciente)
            if (this._snackBar.valError(respuestaCrear)) return;
            this._snackBar.open(respuestaCrear.payload.msg, 's')
        }
        this.onClose()
    }

    async obtenerPlanes() {
        let listadoPlanes = await this.service.get('obtenerPlanes', {});
        if (this._snackBar.valError(listadoPlanes)) return;
        this.planesAtencion = listadoPlanes.payload;
    }

    async getTiposDocumentos(){
        let tiposDocumentos = await this.service.getTiposDocumentos();
        this.tiposId = [...this.tiposId, ...tiposDocumentos];
    }

    async obtenerGeneros() {
        let listadoGeneros = await this.service.get('obtenerGeneros', {});
        if (this._snackBar.valError(listadoGeneros)) return;
        this.sexos = listadoGeneros.payload;
    }

    async obtenerZonasResidencia() {
        let listadoZonas = await this.service.get('obtenerZonasResidencia', {});
        if (this._snackBar.valError(listadoZonas)) return;
        this.zonas = listadoZonas.payload;
    }

    async obtenerEstratos() {
        let listadoEstratos = await this.service.get('obtenerEstratos', {});
        if (this._snackBar.valError(listadoEstratos)) return;
        this.estratos = listadoEstratos.payload;
    }

    async obtenerEstadosCiviles() {
        let listadoEstados = await this.service.get('obtenerEstadosCiviles', {});
        if (this._snackBar.valError(listadoEstados)) return;
        this.estadosCiviles = listadoEstados.payload;
    }

    async obtenerRangos() {
        let listadoRangos = await this.service.get('obtenerRangos', {});
        if (this._snackBar.valError(listadoRangos)) return;
        this.rangos = listadoRangos.payload;
    }

    async obtenerTiposAfiliado() {
        let listadoTiposAfiliado = await this.service.get('obtenerTiposAfiliado', {});
        if (this._snackBar.valError(listadoTiposAfiliado)) return;
        this.tiposAfiliado = listadoTiposAfiliado.payload;
    }

    async obtenerBodegas() {
        let listadoBodegas = await this.service.get('obtenerBodegas', {});
        if (this._snackBar.valError(listadoBodegas)) return;
        this.bodegas = listadoBodegas.payload;
    }

    async obtenerDepartamentos() {
        let listadoDepartamentos = await this.service.get('obtenerDepartamentos', {});
        if (this._snackBar.valError(listadoDepartamentos)) return;
        this.departamentos = listadoDepartamentos.payload;
    }

    async obtenerMunicipios(departamento) {
        let listadoMunicipios = await this.service.get('listarMunicipiosPorDepartamento', { departamento: departamento });
        if (this._snackBar.valError(listadoMunicipios)) return;
        this.municipios = listadoMunicipios.payload;
    }

    async obtenerSubplanes() {
        let listadoSubplanes = await this.service.get('obtenerSubplanes', { tipo_plan: this.paciente.planAtencion });
        if (this._snackBar.valError(listadoSubplanes)) return;
        this.subplanes = listadoSubplanes.payload;
    }


    async buscarPaciente() {
        if (this.paciente.tipoId == null || this.paciente.numeroDocumento == null) {
            this._snackBar.open('Ingrese el tipo y documento del paciente.', "w");
        }
        let obj = {
            tipo_id_paciente: this.paciente.tipoId,
            documento: this.paciente.numeroDocumento,
            tipo_plan: this.paciente.planAtencion
        }
        let paciente = (await this.service.get('obtenerPaciente', obj)).payload[0]

        if (paciente) {
            this.pacienteExistente = true
            this.llenarPaciente(paciente)
        } else {
            this.pacienteExistente = false
            this.llenarPaciente({})
        }

        this.obtenerSubplanes()

        this.habilitarCampos = true;
    }

    llenarPaciente(resp) {
        this.paciente.primerApellido = resp.primer_apellido?.trim() || null;
        this.paciente.segundoApellido = resp.segundo_apellido?.trim() || null;
        this.paciente.primerNombre = resp.primer_nombre?.trim() || null;
        this.paciente.segundoNombre = resp.segundo_nombre?.trim() || null;
        this.paciente.planAtencionInicial = this.paciente.planAtencion
        this.paciente.tipoIdInicial = this.paciente.tipoId

        this.paciente.fechaNacimiento = this.formatearFechaParaInput(resp.fecha_nacimiento);
        this.paciente.sexo = resp.sexo_id || null;
        this.paciente.zonaResidencia = resp.zona_residencia || null;

        this.paciente.direccionResidencia =
            resp.direccion_residencia && resp.direccion_residencia !== '0'
                ? resp.direccion_residencia.trim()
                : null;

        this.paciente.telefonoResidencia =
            resp.telefono_residencia && resp.telefono_residencia !== '0'
                ? resp.telefono_residencia.trim()
                : null;

        this.paciente.celular =
            resp.telefono_movil && resp.telefono_movil !== '0'
                ? resp.telefono_movil.trim()
                : null;

        this.paciente.estrato = resp.tipo_estrato_id?.trim() || null;
        this.paciente.estadoCivil = resp.tipo_estado_civil_id || null;
        this.paciente.tipoAfiliado = resp.tipo_afiliado_id || null;
        this.paciente.rangoId = resp.rango || null;
        this.paciente.bodega = resp.bodega

        this.paciente.departamentoId = resp.tipo_dpto_id || null;

        if (this.paciente.departamentoId) {
            this.onChangeDepartamento(this.paciente.departamentoId);
            this.paciente.municipioId = resp.tipo_mpio_id || null;
        } else this.paciente.municipioId = null

    }

    formatearFechaParaInput(fecha: string | null): string | null {
        if (!fecha) return null;

        const [dd, mm, yyyy] = fecha.split('/');
        if (!dd || !mm || !yyyy) return null;

        return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
    }

    validarCamposPaciente() {

        const errores = this.camposObligatoriosPaciente
            .filter(([campo]) =>

                (!this.habilitarCampos && !['tipoId', 'numeroDocumento', 'planAtencion'].includes(campo))
                    ? false
                    : !this.paciente?.[campo] ||
                    (typeof this.paciente[campo] === 'string' && !this.paciente[campo].trim())
            )
            .map(([, label]) => `El campo '${label}' es obligatorio.`);

        if (errores.length) {
            errores.forEach(msg =>
                this._snackBar.valError({ error: true, msg })
            );
            return false;
        }

        const tel = this._global.validarTelefonoCO(this.paciente.telefonoResidencia, 'fijo');
        const cel = this._global.validarTelefonoCO(this.paciente.celular, 'celular');

        this.paciente.telefonoResidencia = tel.limpio;
        this.paciente.celular = cel.limpio;

        if (this.paciente.telefonoResidencia && !tel.valido) {
            this._snackBar.valError({ error: true, msg: 'Teléfono de residencia con formato no válido.' })
            return false;
        }

        if (this.paciente.celular && !cel.valido) {
            this._snackBar.valError({ error: true, msg: 'Celular con formato no válido.' })
            return false;
        }


        return true;
    }


    onClose() {
        this.dialogRef.close();
    }

    ngOnInit(): void {
        this.paciente.bodega = this.dataUsuario.bodega_id
        this.obtenerPlanes()
        this.getTiposDocumentos()
        this.obtenerGeneros()
        this.obtenerZonasResidencia()
        this.obtenerEstratos()
        this.obtenerEstadosCiviles()
        this.obtenerRangos()
        this.obtenerTiposAfiliado()
        this.obtenerBodegas()
        this.obtenerDepartamentos()
    }

}
