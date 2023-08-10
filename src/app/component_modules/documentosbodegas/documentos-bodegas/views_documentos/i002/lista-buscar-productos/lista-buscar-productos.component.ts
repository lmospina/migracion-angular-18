import { Component, OnInit, Inject, Input } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { I002Service } from '../../../../../../services/bodegas/I002/i002.service'
import { Router } from "@angular/router";
import Texto from '../../../../../../helpers_g/texto';
import Tabla from '../../../../../../helpers_g/tabla';
import { SnackBarService } from '../../../../../../services/snackBar/snack-bar.service';

@Component({
    selector: 'app-lista-buscar-productos',
    templateUrl: './lista-buscar-productos.component.html',
    styleUrls: ['./lista-buscar-productos.component.scss']
})


export class listaBuscarProductos implements OnInit {

    @Input() data: any;
    tablaProductos: any = {cols: [], allColumns: [] }
    convenciones: any = [
        {name: 'Regulado',class: '_bg_primary', id: '0'},
        {name: 'Sin contrato',class: '_bg_success', id: '1', cod: 'N'},
        {name: 'Con contrato',class: '_bg_danger', id: '2', cod: 'A'},
    ];
    filtroBusqueda: any
    listaLaboratorios: any
    laboratorio: any

    constructor(
        private service: I002Service,
        private router: Router,
        public dialog: MatDialog,
        private texto: Texto,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
    ) { 
        // this.data = this.router.getCurrentNavigation().extras.state; 
    }
    
    async ngOnInit(): Promise<void>  {
        console.log("listaProductosIngresados ----------------------- ", this.data);
        this.listarLaboratorios()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'Codigo', prop: 'codigo_producto', width: 60},
            {name: 'Descripcion', prop: 'lote', width: 200},
            {name: 'Cantidad', prop: 'nombre', width: 40},
            {name: 'Cant. Recibida', prop: 'fecha_registro', width: 80},
            {name: 'Lote', prop: 'accion_id', width: 80},
            {name: 'Localizacion', prop: 'cantidad_antes', width: 80},
            {name: 'Fecha Vencimiento', prop: 'actual', width: 80},
            {name: 'Valor Unitario', prop: 'fecha_vencimiento', width: 80},
            {name: 'Opcion', prop: 'fecha_vencimiento', width: 80}
        ];
        this.tablaProductos.cols = columns;
        this.tablaProductos.allColumns = columns;
    }

    async asignar(campo:string, $event){
        this[campo] = $event;
    }

    async listarLaboratorios(){
        const response = await this.service.listarLaboratorios({obj: ''});
        if(this._snackBar.valError(response)) return [];
        response.payload.unshift({descripcion: 'Todos', laboratorio_id: ''});
        this.listaLaboratorios = response.payload
    }
}

