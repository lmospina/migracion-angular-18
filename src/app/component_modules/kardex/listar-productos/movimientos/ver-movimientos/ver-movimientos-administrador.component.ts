import { Component, Inject, OnInit, Input, Injectable } from '@angular/core';
import Tabla from '../../../../../helpers_g/tabla';
import Form from '../../../../../helpers_g/form';
import { kardexService } from '../../../../../services/kardex/kardex.service'
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import  ComunicacionesService  from '../../../../../services/comunicaciones.service';

@Component({
    selector: 'app-ver-movimientos-administrador',
    templateUrl: './ver-movimientos-administrador.component.html',
    styleUrls: ['./ver-movimientos-administrador.component.scss']
})

export class verMovimientosAdministrador implements OnInit {

    titulos = ['Movimientos', 'Pendientes Farmacias', 'Pendientes Clientes', 'Pendientes Ordenes De Compra']
    index: any = 0;
    tabs: any[] = [];
    datos: any

    constructor(private kardexService: kardexService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public form: Form,
        public dialog: MatDialog,
        private comunicacionesService:ComunicacionesService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialogRef: MatDialogRef<verMovimientosAdministrador>) { }

    ngOnInit(): void {
        this.tabs.push({ index: 0, title: 'Movimientos', tabKey: 'step1'});
        this.tabs.push({ index: 1, title: 'Pendientes Farmacias', tabKey: 'step2' });
        this.tabs.push({ index: 2, title: 'Pendientes Clientes', tabKey: 'step3' });
        this.tabs.push({ index: 3, title: 'Pendientes Ordenes De Compra', tabKey: 'step4' });

    }

    tabChange(event) {
        const tab = this.tabs[event.index];
        this.index = event.index
    }

}


// -------------- \\// -------------- \\// -------------- \\// -------------- \\

@Component({
    selector: 'app-ver-movimientos-productos',
    templateUrl: './ver-movimientos-productos.component.html',
    styleUrls: ['./ver-movimientos-administrador.component.scss']
})

export class verMovimientosProductos implements OnInit {

    constructor(private kardexService: kardexService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public form: Form,){ }    

    ngOnInit(): void {
        console.log("verMovimientos ------------------- ", this.data);
        
    }

    ngOnDestroy() {}

}


// -------------- \\// -------------- \\// -------------- \\// -------------- \\

@Component({
    selector: 'app-ver-pendientes-farmacias',
    templateUrl: './ver-pendientes-farmacias.component.html',
    styleUrls: ['./ver-movimientos-administrador.component.scss']
})

export class verPendientesFarmacias implements OnInit {

    constructor(private kardexService: kardexService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public form: Form,){ }

    ngOnInit(): void {
        console.log("farmacias ------------------- ", this.data);
    }

    ngOnDestroy() {}

}


// -------------- \\// -------------- \\// -------------- \\// -------------- \\

@Component({
    selector: 'app-ver-pendientes-clientes',
    templateUrl: './ver-pendientes-clientes.component.html',
    styleUrls: ['./ver-movimientos-administrador.component.scss']
})

export class verPendientesClientes implements OnInit {

    constructor(private kardexService: kardexService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public form: Form,){ }

    ngOnInit(): void {
        console.log("clientes ------------------- ", this.data);
    }

    ngOnDestroy() {}

}


// -------------- \\// -------------- \\// -------------- \\// -------------- \\

@Component({
    selector: 'app-ver-pendientes-oc',
    templateUrl: './ver-pendientes-oc.component.html',
    styleUrls: ['./ver-movimientos-administrador.component.scss']
})

export class verPendientesOc implements OnInit {

    constructor(private kardexService: kardexService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public form: Form,){ }

    ngOnInit(): void {
        console.log("oc ------------------- ", this.data);
    }

    ngOnDestroy() {}

}
