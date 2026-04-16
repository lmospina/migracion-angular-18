import { Component, OnInit } from '@angular/core';
import Texto from 'src/app/helpers_g/texto';
import Tabla from 'src/app/helpers_g/tabla';
import { BaseApiService } from '../../../../../services/base-api.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { Router } from "@angular/router";
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';

@Component({
    selector: 'app-i013',
    templateUrl: './i013.component.html',
    styleUrls: ['./i013.component.scss', './../i002/i002.component.scss'],
    providers: [BaseApiService]
})
export class I013Component implements OnInit {



    tiposIdPaciente: any[] = []
    data:any= {};
    formula:any= {};
    datos:any;
    colDispensados: any = {...this.tabla.columnas};
    colTemporales: any = {...this.tabla.columnas};
    docTemp: any;


    loading: boolean = false


    buttonXAprobar: boolean = true
    validaDuplicados: boolean = false
    valueOrdenesCompra: any

    constructor(
        private srvc: BaseApiService,
        private router: Router,
        public dialog: MatDialog,
        // public _dialog: NgDialogAnimationService,
        private texto: Texto,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
        // private tabChangeService: TabChangeService,
        // private comunicacionesService:ComunicacionesService,

    ) {
        this.srvc.setRouteKey('I013');
        console.log('this.srvc.modulo ::::::::::::::::::::::', this.srvc.modulo?.variables?.['tiposIdPaciente']);
        console.log('this.router.getCurrentNavigation().extras.state; ', this.router.getCurrentNavigation().extras.state);
        this.datos = this.router.getCurrentNavigation().extras.state;
        if(!this.datos)
            this._snackBar.open('No se ha cargado la información referente al documento, por favor ingresar de nuevo al documento', 'e')
        this.datos = this.datos ? this.datos : {};
        if(this.datos?.doc_tmp_id)
            this.getDocTemp(this.datos.doc_tmp_id);


    }

    ngOnInit(): void {
        this.obtenerTiposIdPaciente();
        this.inicializarTablaDispensados();
        this.inicializarTablaTemorales()
    }

    inicializarTablaDispensados() {
        // let width = 150;
        let columns:any = [
            {name: 'Codigo', prop: 'codigo_producto', width: 30},
            {name: 'Nombre', prop: 'descripcion', width: 350},
            {name: 'Cantidad', prop: 'cantidad', width: 10},
            {name: 'Lote', prop: 'lote', width: 15},
            {name: 'Fecha Venc.', prop: 'fecha_vencimiento', width: 15},
            {name: 'Entrea', prop: 'numero_entrega', width: 15},
            {name: 'Tipo', prop: 'tipo', width: 15},
        ];
        this.colDispensados.cols = columns;
        this.colDispensados.allColumns = columns;
    }

    inicializarTablaTemorales() {
        // let width = 150;
        let columns:any = [
            {name: 'Codigo', prop: 'codigo_producto', width: 30},
            {name: 'Nombre', prop: 'descripcion_producto', width: 400},
            {name: 'Cantidad', prop: 'cantidad_ingresada', width: 10},
            {name: 'Lote', prop: 'lote', width: 15},
            {name: 'Fecha Venc.', prop: 'fecha_vencimiento', width: 15},
            {name: 'Opc', width: 10},
        ];
        this.colTemporales.cols = columns;
        this.colTemporales.allColumns = columns;
    }

    validarForm(): boolean {
        return (!this.texto.isEmpty(this.data.pacienteId) && !this.texto.isEmpty(this.data.formulaPapel) && this.data.tipoIdPaciente);
    }

    async buscarFormula(){
        console.log('this.data.tipoIdPaciente.tipo_id_paciente ::::::::::::.', this.data.tipoIdPaciente.tipo_id_paciente);
        let response = await this.srvc.get('buscarFormula' ,{...this.data, tipoIdPaciente: this.data.tipoIdPaciente.tipo_id_paciente}, {loader: true});
        if(this._snackBar.valError(response)) return;
        this.formula = response.payload;
    }

    async obtenerTiposIdPaciente(){
        let variable = this.srvc.modulo?.variables?.['tiposIdPaciente'];
        if(variable && variable.valor.length)
            this.tiposIdPaciente = variable.valor;
        else{
            let response = await this.srvc.get('obtenerTiposIdPaciente' ,{});
            if(this._snackBar.valError(response)) return;
            this.tiposIdPaciente = response.payload;
        }
        // this.data.formulaPapel = '4353';
        // this.data.pacienteId = '31467749';
        // this.data.formulaPapel = '13722374';
        // this.data.pacienteId = '16484397';
        this.data.formulaPapel = '3636';
        this.data.pacienteId = '31468555';
        this.data.tipoIdPaciente = this.tiposIdPaciente[0];
    }

    async buscadorFormulas(event: any) {
        if (this.texto.enterOrNoButton(event.which)) await this.buscarFormula();
    }

    async asignar(campo:string, $event){
        this[campo] = $event;
        this.data[campo] = $event;
    }

    atras(){
        this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
    }

    async newDocTemp(){
        let response = await this.srvc.get('newDocTemp', {
            tipoIdPaciente: this.formula.tipo_id_paciente,
            pacienteId: this.formula.paciente_id,
            formulaPapel: this.formula.formula_papel,
            formulaId: this.formula.formula_id,
            bodegasDocId: this.datos.bodegas_doc_id
        }, {loader: true});
        if(this._snackBar.valError(response)) return;
        this._snackBar.open('Se creó el documento correctamente', 's');
        this.docTemp = response.payload;
    }

    async deleteDocTemp(){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: 'Mensaje del Sistema', mensaje: 'Desea eliminar el documento?'},
        });

        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                let response = await this.srvc.get('deleteDocTemp', {
                    docTempId: this.docTemp.doc_tmp_id,
                }, {loader: true});
                if(this._snackBar.valError(response)) return;
                this._snackBar.open('Se eliminó el documento correctamente', 's');
                this.atras();
            }
        })


    }

    async getDocTemp(docTempId){
        let response = await this.srvc.get('getDocTemp', {
            docTempId,
            formulaId:  this.datos.formula_id,
            formulaPapel:  this.datos.formula_papel,
        }, {loader: true});
        if(this._snackBar.valError(response)) return;
        this.formula = response.payload.formula;
        this.docTemp = response.payload.docTmp;
    }

    async createDoc(){
        let response = await this.srvc.get('createDoc', {
            formulaId:  this.datos.formula_id,
            docTempId: this.docTemp.doc_tmp_id
        }, {loader: true});
        if(this._snackBar.valError(response)) return;
    }
}
