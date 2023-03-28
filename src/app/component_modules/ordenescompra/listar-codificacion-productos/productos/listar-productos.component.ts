import { Component, OnInit } from "@angular/core";
import { Router } from '@angular/router';
import Tabla from '../../../../helpers_g/tabla';
import { CodificacionProductosService } from '../../../../services/codificacionProductos/codificacion-productos.service'
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import  ComunicacionesService  from '../../../../services/comunicaciones.service';

@Component({
    selector: 'app-listar-productosCP',
    templateUrl: './listar-productos.component.html',
    styleUrls: ['./listar-productos.component.scss']
})

export class ListarProductosCPComponent implements OnInit {

    data: any
    listaProductosCP: any
    productosCP: any = { cols: [], allColumns: [] }
    opened_: boolean;

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
    ){
       this.data = this.router.getCurrentNavigation().extras.state.data
    }

    async ngOnInit() {
        console.log("entra en listar productos --------------------------- ", this.data);
        this.subscribeOpenedMenu()
        this.inicializarTabla()
        this.tabla.resizeTable(600);
    }

    volverAtras(){
        this.router.navigate(['/ordenescompra/#/ListarCodificacionProductos']);
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'CODIGO-PRODUCTO 1', prop: 'codigo_producto', width: 100},
            {name: 'GRUPO', prop: 'grupo', width: 90},
            {name: 'CLASE', prop: 'clase', width: 90},
            {name: 'DESCRIPCION', prop: 'descripcion_full', width: 300},
            {name: 'Princ.Activo/SubClase', prop: 'subclase', width: 80},
            {name: 'IVA', prop: 'iva', width: 25},
            {name: 'MDTO', prop: '', width: 25},
            {name: 'REGULADO', prop: 'producto_regulado', width: 25},
            {name: 'MODIFICAR', prop: 'modificar', width: 25},
            {name: 'FACTOR\nDE CONVERSIÓN', prop: 'conversion', width: 100},
            {name: 'ESTADO', prop: 'estadoInactivar', width: 25},
        ];
        this.productosCP.cols = columns;
    }

    subscribeOpenedMenu(){
        this.comunicacionesService.opened_.subscribe(opened_ => {
          this.opened_ = opened_;
          this.tabla.resizeTable(600);
        })
    }

    async listaProductosCreadosBuscados(){
        let obj = {

        }

        const response = await this.CPService.get('listaProductosCreadosBuscados', obj)
        if(this._snackBar.valError(response)) return;
        this.listaProductosCP = response.payload
    }

}