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
    selector: 'app-sincronizar-dispensacion',
    templateUrl: './sincronizar-dispensacion.component.html',
    styleUrls: ['./sincronizar-dispensacion.component.scss']
})
export class SincronizarDispensacionExternaComponent implements OnInit {

    loading: boolean = false;
    config = { ctrl: this };

    sw_domicilio: boolean = false;
    esUsuarioFarmaciaApoyo: boolean = false;

    fecha_inicial: string = '';
    fecha_final: string = '';
    tiposBusqueda: any = [];
    tipoBusqueda: any = [];
    listaFormulas: any = [];
    listaDispensacionesRealizadas: any = []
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

    async getTiposDocumentos() {
        let tiposDocumentos = await this.service.getTiposDocumentos();
        this.tiposBusqueda = [...this.tiposBusqueda, ...tiposDocumentos];
        this.tipoBusqueda = this.tiposBusqueda[1];
    }


    async buscarDispensacionesRealizadas() {
        this.loading = true;
        var obj = {
            tipo_id_paciente: this.tipoBusqueda.id,
            paciente_id: this.identificacion,
            formula_papel: this.numero_formula,
            fecha_inicial: this.fecha_inicial,
            fecha_final: this.fecha_final,
        }

        let buscarDispensacionesRealizadas = await this.service.get('buscarDispensacionesRealizadas', obj);

        if (buscarDispensacionesRealizadas.error) {
            this._snackBar.open(buscarDispensacionesRealizadas.msg, 'w')
            return
        }
        this.listaDispensacionesRealizadas = buscarDispensacionesRealizadas.payload.data;
        this.inicializarTabla();
        this.loading = false;
    }

    async verPdf(row) {
        global.visualizarBASE64(row.pdf_dispensacion)
    }

    async verDetalle(row) {
        const dialogRef = this._dialog.open(DetalleDispensacionComponent, {
            data: row,
            maxWidth: 'none !important',
            maxHeight: '95vh',
            width: '90%',
            disableClose: true,
            animation: { to: 'left' }
        });
    }

    async sincronizar(row) {
        this.service.comunicacionesService.showLoader();
        let respuestaSincronizacion = await this.service.post('sincronizarDispensacionAnterior', row)
        if (this._snackBar.valError(respuestaSincronizacion)) {
            this.service.comunicacionesService.hideLoader();
        }
        else {
            this._matSnackBar.open('Fórmula sincronizada correctamente con Cosmitet', 'OK', {
                duration: 4000,
                panelClass: ['success-snackbar']
            });
            this.service.comunicacionesService.hideLoader();
        }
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
            { name: 'FORMULA PAPEL', prop: 'formula_id', width: 110 },
            { name: 'ID DUANA', prop: 'formula_id_duana', width: 110 },
            { name: 'IDENTIFICACIÓN', prop: 'paciente_id', width: 200 },
            { name: 'PACIENTE', prop: 'nombre_paciente', width: 300 },
            { name: '#ENTREGA', prop: 'num_entrega', width: 110 },
            { name: 'BODEGA', prop: 'bodega', width: 110 },
            { name: 'CUOTA MODERADORA', prop: 'valor_cuota_moderadora', width: 110 },
            { name: 'PLAN ID', prop: 'plan_id', width: 30 },
            { name: 'PDF', prop: '', width: 30 },
            { name: 'DETALLE', prop: '', width: 80 },
            { name: 'SINCRONIZAR', prop: '', width: 80 },
        ];

        this.colums.cols = columns;

    }

}
