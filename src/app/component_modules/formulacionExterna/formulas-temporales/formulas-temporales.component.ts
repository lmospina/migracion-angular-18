import { Component, OnInit } from '@angular/core';
import { Router } from "@angular/router";
import { FormulacionExternaService } from 'src/app/services/formulacionExterna/formulacion-externa.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { MatSnackBar } from '@angular/material/snack-bar'; //Angular 15
//import { MatLegacySnackBar as MatSnackBar } from '@angular/material/legacy-snack-bar';    //Angular 14
import Tabla from '../../../helpers_g/tabla';
import { global } from '../../../helpers_g/global';
import { RegistroLlamadasComponent } from '../registro-llamadas/registro-llamadas.component';
import { NgDialogAnimationService } from 'src/app/services/dialog.service';
import { DetalleDispensacionComponent } from '../detalle-dispensacion/detalle-dispensacion.component';

@Component({
    selector: 'app-formulas-temporales',
    templateUrl: './formulas-temporales.component.html',
    styleUrls: ['./formulas-temporales.component.scss']
})
export class FormulasTemporalesExternaComponent implements OnInit {

    loading: boolean = false;
    config = { ctrl: this };

    sw_domicilio: boolean = false;
    esUsuarioFarmaciaApoyo: boolean = false;

    fecha_inicial: string = '';
    fecha_final: string = '';
    tiposBusqueda: any = [];
    tipoBusqueda: any = [];
    listaFormulas: any = [];
    listaFormulasTemporales: any = []
    listaFarmaciasApoyo: any = [];


    // identificacion: string = '';
    identificacion: string = '';
    numero_formula: string = '';
    nombre_paciente: string = '';
    filtroBusqueda: string = '';

    colums: any = { ...this.tabla.columnas };


    constructor(
        private service: FormulacionExternaService,
        private _snackBar: SnackBarService,
        private _matSnackBar: MatSnackBar,
        public tabla: Tabla,
        private router: Router,
        public _dialog: NgDialogAnimationService,
    ) { }

    async getTiposDocumentos(){
        let tiposDocumentos = await this.service.getTiposDocumentos();
        this.tiposBusqueda = [...this.tiposBusqueda, ...tiposDocumentos];
        this.tipoBusqueda = this.tiposBusqueda[1];
    }

    async buscarFormulasTemporales() {
        this.loading = false;
        var obj = {
            tipo_id_paciente: this.tipoBusqueda.id,
            paciente_id: this.identificacion,
            fecha_inicial: this.fecha_inicial,
            fecha_final: this.fecha_final,
        }

        let buscarFormulasTemporales = await this.service.get('obtenerFormulaExternaTmp', obj);
        if (buscarFormulasTemporales.error) {
            this._snackBar.open(buscarFormulasTemporales.msg, 'e')
            return
        }
        this.listaFormulasTemporales = buscarFormulasTemporales.payload;
        this.loading = false;
        this.inicializarTabla();
    }

    async eliminarTemporal(row) {
        var obj = {
            tmp_formula_id : row.tmp_formula_id
        }
        let eliminarTemporal = await this.service.post('eliminarFormulaExternaTmp', obj);
        if (this._snackBar.valError(eliminarTemporal))return
        else  this._snackBar.open(eliminarTemporal.payload.msg, 's')

        this.buscarFormulasTemporales()
    }
    /**
    * asigna valor a las valirables
    * @param model nombre de la variable
    * @param event valor que se quiere asignar
    */
    asignar(model: string, event: any) {
        console.log(`asignar: \n model: ${model} \n event: ${event} `);
        this[model] = event;
    }

    async UsuarioFarmaciaApoyo() {
        let userFA = await this.service.get('esUsuarioFarmaciaApoyo', {});
        console.log("esFormulaFarmaciaApoyo >>> ", userFA);
        if (this._snackBar.valError(userFA)) return;
        this.esUsuarioFarmaciaApoyo = userFA.payload;
    }

    async ngOnInit(): Promise<void> {
        await this.UsuarioFarmaciaApoyo()
        this.getTiposDocumentos();
    }

    inicializarTabla() {
        let columns: any = [];

        columns = [
            { name: 'FORMULA PAPEL', prop: 'tmp_formula_papel', width: 110 },
            { name: 'IDENTIFICACIÓN', prop: '', width: 200 },
            { name: 'PACIENTE', prop: 'nombre_paciente', width: 300 },
            { name: 'F. FORMULA', prop: 'fecha_formula', width: 150},
            { name: 'PLAN', prop: 'plan_descripcion', width: 250 },
            { name: 'USUARIO', prop: 'usuario', width: 150},
            { name: 'OPC', prop: '', width: 80 },
        ];

        this.colums.cols = columns;

    }

}
