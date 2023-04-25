import { Component, Inject, OnInit } from "@angular/core";
import { Router } from '@angular/router';
import Tabla from '../../../../../helpers_g/tabla';
import { CodificacionProductosService } from '../../../../../services/ordenescompra/codificacion-productos/codificacionProductos.service'
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import  ComunicacionesService  from '../../../../../services/comunicaciones.service';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import  { NgDialogAnimationService }  from '../../../../../services/dialog.service';
import { FormProductos } from '../form-productos/form-productos.component'

@Component({
    selector: 'app-form-creacion',
    templateUrl: './form-creacion.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class FormCreacion implements OnInit {

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {}

    grupo(obj){
        const dialogRef = this.dialog.open(crearGrupo, {
            data: obj,
            maxWidth: '30vw',
            maxHeight: '30vh',
            height: '100%',
            width: '100%',});
        dialogRef.afterClosed().subscribe(async result => { })
    }

    clase(obj){
        const dialogRef = this.dialog.open(crearClase, {
            data: obj,
            maxWidth: '80vw',
            maxHeight: '95vh',
            height: '100%',
            width: '100%',});
        dialogRef.afterClosed().subscribe(async result => { })
    }

    subclaseMolecula(obj){
        const dialogRef = this.dialog.open(crearSubclaseMolecula, {
            data: obj,
            maxWidth: '80vw',
            maxHeight: '95vh',
            height: '100%',
            width: '100%',});
        dialogRef.afterClosed().subscribe(async result => { })
    }

    subclaseInsumo(obj){
        const dialogRef = this.dialog.open(crearSubclaseInsumo, {
            data: obj,
            maxWidth: '80vw',
            maxHeight: '95vh',
            height: '100%',
            width: '100%',});
        dialogRef.afterClosed().subscribe(async result => { })
    }

    crearProducto(obj){
        const dialogRef = this.dialog.open(FormProductos, {
            data: obj,
            maxWidth: '30vw',
            maxHeight: '30vh',
            height: '100%',
            width: '100%',});
        dialogRef.afterClosed().subscribe(async result => { })
    }

}


@Component({
    selector: 'app-form-creacion-grupo',
    templateUrl: './form-creacion-grupo.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class crearGrupo implements OnInit {
    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {}
}


@Component({
    selector: 'app-form-creacion-clase',
    templateUrl: './form-creacion-clase.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class crearClase implements OnInit {

    listaPaises: any
    valuePaises: any
    valueLaboratorios: any
    listaLaboratorios: any
    claseLaboratorio: any = {cols: [], allColumns: [] }

    codLaboratorio: any
    nombreLaboratorio: any
    direccionLaboratorio: any
    telefonoLaboratorio: any

    nombreLabB: any
    codigoLabB: any

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {
        this.listarPaises()
        await this.listarLaboratoriosClase()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    async listarPaises(){
        const response = await this.CPService.get('listarPaises', {})
        if(this._snackBar.valError(response)) return;
        this.listaPaises = response.payload
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

    async listarLaboratoriosClase(){
        let obj = {
            laboratorioId: this.codigoLabB,
            descripcion: this.nombreLabB
        }
        console.log("listarLaboratoriosClase ---------- ", obj);
        

        const response = await this.CPService.get('listarLaboratoriosClase', obj)
        if(this._snackBar.valError(response)) return;
        this.listaLaboratorios = response.payload
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'ID', prop: 'laboratorio_id', width: 50},
            {name: 'LABORATORIO', prop: 'descripcion', width: 300},
            {name: 'DIRECCION', prop: 'direccion', width: 150},
            {name: 'TELEFONO', prop: 'telefono', width: 70},
            {name: 'PAIS', prop: 'pais', width: 100},
            {name: 'OP', prop: 'estado', width: 50},
            {name: 'MOD', width: 50},
            {name: 'PROV', width: 50},
            {name: 'TITU', width: 50},
            {name: 'FABR', width: 50},
        ];
        this.claseLaboratorio.cols = columns;
        this.claseLaboratorio.allColumns = columns;
    }

    async buscar(){
        this.listarLaboratoriosClase()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }
}


@Component({
    selector: 'app-form-creacion-subclase',
    templateUrl: './form-creacion-subclase.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class crearSubclaseMolecula implements OnInit {

    nombreLabB: any
    codigoLabB: any
    listaSubclaseMolecula: any
    subClaseMolecula: any = {cols: [], allColumns: [] }

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {
        await this.listarMoleculaSubClase()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

    async listarMoleculaSubClase(){
        let obj = {
            laboratorioId: this.codigoLabB,
            descripcion: this.nombreLabB
        }

        const response = await this.CPService.get('listarMoleculaSubclase', obj)
        if(this._snackBar.valError(response)) return;
        this.listaSubclaseMolecula = response.payload
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'CODIGO', prop: 'molecula_id', width: 50},
            {name: 'NOMBRE', prop: 'descripcion', width: 300},
            {name: 'MOD', width: 50},
            {name: 'OP', prop: 'estado', width: 50}
        ];
        this.subClaseMolecula.cols = columns;
        this.subClaseMolecula.allColumns = columns;
    }

    async buscar(){
        this.listarMoleculaSubClase()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }
}


@Component({
    selector: 'app-form-creacion-insumo',
    templateUrl: './form-creacion-insumo.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class crearSubclaseInsumo implements OnInit {

    nombreLabB: any
    codigoLabB: any
    listaSubclaseInsumo: any
    subClaseInsumo: any = {cols: [], allColumns: [] }

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {
        await this.listarMoleculaSubClase()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

    async listarMoleculaSubClase(){
        let obj = {
            laboratorioId: this.codigoLabB,
            descripcion: this.nombreLabB
        }

        const response = await this.CPService.get('listarLaboratoriosClase', obj)
        if(this._snackBar.valError(response)) return;
        this.listaSubclaseInsumo = response.payload
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'CODIGO', prop: 'laboratorio_id', width: 50},
            {name: 'NOMBRE', prop: 'descripcion', width: 300},
            {name: 'MOD', width: 50},
            {name: 'OP', prop: 'estado', width: 50}
        ];
        this.subClaseInsumo.cols = columns;
        this.subClaseInsumo.allColumns = columns;
    }

    async buscar(){
        this.listarMoleculaSubClase()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }
}