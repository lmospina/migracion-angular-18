import { Component, OnInit } from '@angular/core';
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import Tabla from '../../../helpers_g/tabla';

@Component({
    selector: 'app-nueva-formula-externa',
    templateUrl: './nueva-formula-externa.component.html',
    styleUrls: ['./nueva-formula-externa.component.scss']
})
export class NuevaFormulaExternaComponent implements OnInit {
    tiposBusqueda: any = [];
    tipo_busqueda: any = [];
    listaTipoFormula: any = [];
    tiposFormula: any = [];
    afiliado: any = [];
    listaProfesionales: any = [];
    listaMunicipios: any = [];
    columns: any = { ...this.tabla.columnas };
    listaMedicamentosSolicitados: any = [];
    planesBusqueda: any = [];
    rangosPlan: any = [];
    
    loading: boolean = false;
    identificacion_busqueda: string = '29221444';
    plan_busqueda: string;
    sw_domicilio: boolean = false;
    numero_formula: number;
    numero_recetario: string = '';
    nombrePaciente: string = 'LUZ ALEYDA GONZALES';
    planPaciente: string = 'ASOCIACION INDIGENA DEL CAUCA';
    cuotaModeradora: number = 0;
    tipoFormula: any = '';
    rango: any = '';
    profesional: any = '';
    municipio: any = '';
    numeroAutorizacion: any = '';

    fecha: string = '';

    config = { ctrl: this };


    constructor(
        private service: FormulacionExternaService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
    ) { }

    /**
    * asigna valor a las valirables
    * @param model nombre de la variable
    * @param event valor que se quiere asignar
    */
    asignar(model: string, event: any) {
        console.log(`asignar: \n model: ${model} \n event: ${event} `);
        this[model] = event;
    }

    onChangeDomicilio() {
        this.sw_domicilio = !this.sw_domicilio;
        console.log("sw_domicilio >>>>> ", this.sw_domicilio);
    };


    habilitarXpaciente() {
        return (this.afiliado.length == 0) ? true : false;
    }

    async listarTipoDocumento() {
        let listadoTipoDocumento = await this.service.getHC('listarTipoDocumento', {});
        if (this._snackBar.valError(listadoTipoDocumento)) return;
        this.tiposBusqueda = listadoTipoDocumento.payload;
        this.tipo_busqueda = this.tiposBusqueda[1];
    }

    async listarTipoFormula() {
        let listaTipoFormula = await this.service.getHC('listarTipoFormula', {});
        console.log("listaTipoFormula >>>>>>>>>>>>> ", listaTipoFormula);
        if (this._snackBar.valError(listaTipoFormula)) return;
        this.listaTipoFormula = listaTipoFormula.payload;
        this.tipoFormula = this.listaTipoFormula[0];
    }

    async obtenerAfiliado() {
        var obj = {
            tipo_busqueda: this.tipo_busqueda.id,
            identificacion: this.identificacion_busqueda,
        }

        console.log("obj de obtenerAfiliado >>>>>>>>>> ", obj);


        let obtenerAfiliado = await this.service.get('obtenerAfiliado', obj);
        console.log("obtenerAfiliado >>>>>> ", obtenerAfiliado);
        if (this._snackBar.valError(obtenerAfiliado)) return;

        if (obtenerAfiliado.payload[0].estado_afiliado_id == 'RE') {
            this._snackBar.open('Afiliado en estado retirado', "e");
            return;
        }
        this.afiliado = obtenerAfiliado.payload;
        this.afiliado[0].identificacion = this.afiliado.tipo_id_paciente + " " + this.afiliado.paciente_id;
        this.afiliado[0].nombre_completo = this.afiliado.nombres + ' ' + this.afiliado.apellidos;
        this.sw_domicilio = false;
    }

    async buscarProfesional(nombre_profesional) {
        var obj = {
            termino_busqueda: nombre_profesional
        }


        let listaProfesionales = await this.service.get('obtenerProfesionales', obj);

    }

    inicializarTabla() {
        let columns: any = [];

        columns = [
            { name: 'CODIGO', prop: 'formula_papel', width: 110 },
            { name: 'MEDICAMENTO', prop: '', width: 110 },
            { name: 'CANTIDAD', prop: 'nombre_paciente', width: 250 },
            { name: 'DESPACHADO', prop: 'fecha_formula', width: 110 },
            { name: 'PENDIENTE', prop: 'plan_descripcion', width: 250 },
            { name: 'OPCIONES', prop: '', width: 110 },
        ];

        this.columns.cols = columns;

    }


    ngOnInit(): void {
        this.listarTipoDocumento();
        this.listarTipoFormula();
    }

}
