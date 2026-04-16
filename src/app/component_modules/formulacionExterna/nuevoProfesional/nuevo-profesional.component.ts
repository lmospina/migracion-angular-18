import { Component, Inject, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import Tabla from 'src/app/helpers_g/tabla';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { global } from '../../../helpers_g/global';

@Component({
    selector: 'app-nuevo-profesional',
    templateUrl: './nuevo-profesional.component.html',
    styleUrls: ['./nuevo-profesional.component.scss']
})
export class NuevoProfesionalComponent implements OnInit {

    profesional: any = {
        tipoId: null,
        numeroDocumento: null,
        nombreCompleto: null,
        sexo: null,
        celular: null,
        tipoProfesional: null,
        tipoProfesionalDescripcion: null,
        departamentoId: null,
        municipioId: null,
        correo: null,
        estado: null,
        especialidad: null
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
    tiposProfesionales = [];
    tiposEspecialidades = [];
    estados = [
        { id: 0, descripcion: 'INACTIVO' },
        { id: 1, descripcion: 'ACTIVO' }
    ]
    habilitarCampos = false
    _global: any = global
    pacienteExistente: boolean = false

    dataUsuario: any = JSON.parse(localStorage.getItem("data") || '{}');

    private camposObligatoriosProfesional = [
        ['tipoId', 'Tipo de identificación'],
        ['numeroDocumento', 'Número de documento'],
        ['nombreCompleto', 'Nombre'],
        ['sexo', 'Sexo'],
        ['tipoProfesional', 'Tipo de profesional'],
        ['departamentoId', 'Departamento'],
        ['municipioId', 'Municipio'],
        ['estado', 'Estado']
    ];

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private service: FormulacionExternaService,
        private _snackBar: SnackBarService,
        private dialogRef: MatDialogRef<NuevoProfesionalComponent>,
    ) { }


    onChangeDepartamento(value) {
        this.obtenerMunicipios(value)
    }

    async guardarProfesional() {
        if (!this.validarCamposProfesional()) return;
        else {
            let respuestaCrear = await this.service.post('crearProfesional', this.profesional)
            if (this._snackBar.valError(respuestaCrear)) return;
            this._snackBar.open(respuestaCrear.payload.msg, 's')
            this.profesional.tipoProfesionalDescripcion = this.tiposProfesionales.find(
                t => t.tipo_profesional === this.profesional.tipoProfesional
            ).descripcion;
        }
        this.onClose(this.profesional)
    }

    async obtenerTiposProfesionales() {
        let listadoTipos = await this.service.get('obtenerTiposProfesionales', {});
        if (this._snackBar.valError(listadoTipos)) return;
        this.tiposProfesionales = listadoTipos.payload;
    }

    async obtenerEspecialidadesProfesional() {
        let listadoTipos = await this.service.get('obtenerEspecialidadesProfesional', {});
        if (this._snackBar.valError(listadoTipos)) return;
        this.tiposEspecialidades = listadoTipos.payload;
    }

    async getTiposDocumentos() {
        let tiposDocumentos = await this.service.getTiposDocumentos();
        this.tiposId = [...this.tiposId, ...tiposDocumentos];
    }

    async obtenerGeneros() {
        let listadoGeneros = await this.service.get('obtenerGeneros', {});
        if (this._snackBar.valError(listadoGeneros)) return;
        this.sexos = listadoGeneros.payload;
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

    validarCamposProfesional(): boolean {
        const campos = [...this.camposObligatoriosProfesional];

        if (this.profesional?.tipoProfesional === '1') {
            campos.push(['especialidad', 'Especialidad']);
        }

        const errores = campos
            .filter(([campo]) =>
                !this.profesional?.[campo] ||
                (typeof this.profesional[campo] === 'string' &&
                    !this.profesional[campo].trim())
            )
            .map(([, label]) => `El campo '${label}' es obligatorio.`);

        if (errores.length > 0) {
            errores.forEach(msg =>
                this._snackBar.valError({ error: true, msg })
            );
            return false;
        }

        const cel = this._global.validarTelefonoCO(this.profesional.celular, 'celular');

        this.profesional.celular = cel.limpio;

        if (this.profesional.celular && !cel.valido) {
            this._snackBar.valError({ error: true, msg: 'Celular con formato no válido.' })
            return false;
        }

        return true;
    }



    onClose(profesional) {
        this.dialogRef.close(profesional);
    }

    ngOnInit(): void {
        this.obtenerTiposProfesionales()
        this.obtenerEspecialidadesProfesional()
        this.getTiposDocumentos()
        this.obtenerGeneros()
        this.obtenerDepartamentos()
        this.obtenerMunicipios('76')
        this.profesional.nombreCompleto = this.data.termino
        this.profesional.departamentoId = '76'
        this.profesional.municipioId = '001'
        this.profesional.tipoId = 'CC'
        this.profesional.estado = 1
    }

}
