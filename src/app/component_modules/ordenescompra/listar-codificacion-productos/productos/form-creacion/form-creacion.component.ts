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
            maxWidth: '30vw',
            maxHeight: '30vh',
            height: '100%',
            width: '100%',});
        dialogRef.afterClosed().subscribe(async result => { })
    }

    subclaseMolecula(obj){
        const dialogRef = this.dialog.open(crearSubclaseMolecula, {
            data: obj,
            maxWidth: '30vw',
            maxHeight: '30vh',
            height: '100%',
            width: '100%',});
        dialogRef.afterClosed().subscribe(async result => { })
    }

    subclaseInsumo(obj){
        const dialogRef = this.dialog.open(crearSubclaseInsumo, {
            data: obj,
            maxWidth: '30vw',
            maxHeight: '30vh',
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

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
    ){}

    async ngOnInit() {
        await this.listarPaises()
    }

    async listarPaises(){
        const response = await this.CPService.get('listarPaises', {})
        if(this._snackBar.valError(response)) return;
        this.listaPaises = response.payload
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }
}


@Component({
    selector: 'app-form-creacion-subclase',
    templateUrl: './form-creacion-subclase.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class crearSubclaseMolecula implements OnInit {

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
    selector: 'app-form-creacion-insumo',
    templateUrl: './form-creacion-insumo.component.html',
    styleUrls: ['./form-creacion.component.scss']
})

export class crearSubclaseInsumo implements OnInit {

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