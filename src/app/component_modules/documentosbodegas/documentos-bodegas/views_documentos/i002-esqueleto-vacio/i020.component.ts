import { Component, OnInit } from '@angular/core';
import Texto from 'src/app/helpers_g/texto';
import Tabla from 'src/app/helpers_g/tabla';
import { BaseApiService } from '../../../../../services/base-api.service'
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { Router } from "@angular/router";

@Component({
    selector: 'app-i013',
    templateUrl: './i020.component.html',
    styleUrls: ['./i020.component.scss', './../i002/i002.component.scss'],
    providers: [BaseApiService]
})
export class I013Component implements OnInit {

    data:any;
    docTemporal: any;
    listaProductos: any[] = []
    tablaProductos: any = {cols: [], allColumns: [] }
    listaDispensados: any[] = []
    loading: boolean = false


    buttonXAprobar: boolean = true
    validaDuplicados: boolean = false
    valueOrdenesCompra: any

    constructor(
            private srvc: BaseApiService,
            private router: Router,
            // public dialog: MatDialog,
            // public _dialog: NgDialogAnimationService,
            private texto: Texto,
            public tabla: Tabla,
            // private _snackBar: SnackBarService,
            // private tabChangeService: TabChangeService,
            // private comunicacionesService:ComunicacionesService,
    
        ) { 
            this.srvc.setRouteKey('I013');
            this.data = this.router.getCurrentNavigation().extras.state;
            this.data = this.data ? this.data : {};
        }

    ngOnInit(): void {
        console.log('this.srvc.modulo ::::::::::::::::::::::', this.srvc.modulo);
    }

    async asignar(campo:string, $event){
        console.log('this.srvc.modulo ::::::::::::::::::::::', this.srvc.modulo);
        this[campo] = $event;
        this.data[campo] = $event;
    }


    atras(){
        this.router.navigate(['/documentosbodegas/DocumentosBodegas']);
    }

    async newDocTemp(){

    }

    async deleteGetDocTemp(){

    }



}
