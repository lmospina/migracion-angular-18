import { Component, Inject, OnInit } from "@angular/core";
import { Router } from '@angular/router';
import Tabla from '../../../../helpers_g/tabla';
import { CodificacionProductosService } from '../../../../services/ordenescompra/codificacion-productos/codificacionProductos.service'
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import  ComunicacionesService  from '../../../../services/comunicaciones.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';

@Component({
    selector: 'app-listar-productosCP',
    templateUrl: './listar-productos.component.html',
    styleUrls: ['./listar-productos.component.scss']
})

export class ListarProductosCPComponent implements OnInit {
    listaProductosCP: any
    productosCP: any = { cols: [], allColumns: [] }
    opened_: boolean;
    codigoProducto: any = ''
    descripcion: any = ''

    listaGruposCP: any
    valueGrupo: any = {grupo_id: ''}

    listaPerfilTeraputicoCP: any
    valuePerfilTerapeutico: any = {cod_anatomofarmacologico: ''}

    tiposProductos = [
        {
            viewValue: '--- Seleccionar ---',
            value: null
        },
        {
            viewValue: 'Regulado',
            value: 1
        },
        {
            viewValue: 'No Regulado',
            value: 0
        },
    ]
    valueTipoProducto: any = ''
    codigoBarras: any = ''
    mnsje: any

    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.codificacion_productos.opciones

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: NgDialogAnimationService,
    ){
    //    this.data = this.router.getCurrentNavigation().extras.state.data
    }

    async ngOnInit() {
        // console.log("validacionPermisos ------------------- ", this.validacionPermisos);        
        // await this.listarGrupos()
        // await this.listarPerfilTeraputicos()
        // this.listaProductosCreadosBuscados()
        this.subscribeOpenedMenu()
        this.inicializarTabla()
        this.tabla.resizeTable(600);
    }

    volverAtras(){
        this.router.navigate(['/ordenescompra/#/ListarCodificacionProductos']);
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'CODIGO-PRODUCTO 1', prop: 'codigo_producto', width: 60},
            {name: 'GRUPO', prop: 'grupo', width: 100},
            {name: 'CLASE', prop: 'clase', width: 70},
            {name: 'DESCRIPCION', prop: 'descripcion_full', width: 600},
            {name: 'Princ.Activo/SubClase', prop: 'subclase', width: 80},
            {name: 'IVA', prop: 'iva', width: 5},
            {name: 'MDTO', prop: 'sw_medicamento', width: 5},
            {name: 'REGULADO', prop: 'producto_regulado', width: 5},
            {name: 'MODIFICAR', prop: 'modificar', width: 10},
            {name: 'F.C', prop: 'conversion', width: 10},
            {name: 'ESTADO', prop: 'estadoInactivar', width: 10},
        ];
        this.productosCP.cols = columns;
    }

    subscribeOpenedMenu(){
        this.comunicacionesService.opened_.subscribe(opened_ => {
          this.opened_ = opened_;
          this.tabla.resizeTable(600);
        })
    }

    asignar(campo:string, $event){
        this[campo] = $event;
    }

    async busqueda(){
        await this.listaProductosCreadosBuscados()
    }

    async listaProductosCreadosBuscados(){
        let obj = {
            grupoId: this.valueGrupo.grupo_id,
            codigoProducto: this.codigoProducto,
            descripcion: this.descripcion,
            codAnatoFarmacologico: this.valuePerfilTerapeutico.cod_anatomofarmacologico,
            tipoProducto: this.valueTipoProducto,
            codigoBarras: this.codigoBarras
        }

        const response = await this.CPService.get('listaProductosCreadosBuscados', obj)
        if(this._snackBar.valError(response)) return;
        this.listaProductosCP = response.payload
    }

    async listarGrupos(){
        const response = await this.CPService.get('listarGrupos', {})
        if(this._snackBar.valError(response)) return;
        response.payload.unshift({descripcion: 'Todos', grupo_id: ''});
        this.listaGruposCP = response.payload
    }

    async listarPerfilTeraputicos(){
        const response = await this.CPService.get('listarPerfilTerapeutico', {})
        if(this._snackBar.valError(response)) return;
        response.payload.unshift({descripcion: 'Todos', cod_anatomofarmacologico: ''});
        this.listaPerfilTeraputicoCP = response.payload
    }

    async validaTitulo(valida){
        this.mnsje = 'Modificar'
        if (!valida) {
            this.mnsje = 'No tiene permisos de modificar'
            return this.mnsje
        }
        return this.mnsje
    }

    selectEmpresa($event: any) {
        $event.stopPropagation();
        $event.preventDefault();
    
        if ($event.target) {
          $event.target.classList.toggle('selected');
        }
    }

    factorConversion(obj){
        const dialogRef = this.dialog.open(factorConversion, {
            data: obj,
            maxWidth: '40vw',
            maxHeight: '60vh',
            height: '100%',
            width: '100%',
            panelClass:'icon-outside',
            animation: { to: 'bottom' }});
        dialogRef.afterClosed().subscribe(async result => { })
    }

}


@Component({
    selector: 'app-factor-conversion',
    templateUrl: './factor-conversion.html'
})

export class factorConversion implements OnInit {

    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.codificacion_productos.opciones
    codigoProducto: any
    descripcion: any
    listaDataConversion: any
    dataConversion: any = { cols: [], allColumns: [] }
    mnsje: any = ''
    factorConversion: string = ''
    

    constructor(public dialogRef: MatDialogRef<factorConversion>,
        @Inject(MAT_DIALOG_DATA) public data: any,        
        private _snackBar: SnackBarService,
        public tabla: Tabla,
    ){}

    async ngOnInit(){
        console.log("factorConversion ----------------- ", this.data);
        this.codigoProducto = this.data.codigo_producto
        this.descripcion = this.data.descripcion + " " + this.data.presentacion + " | "+ this.data.presentacion_comercial + " " + this.data.clase
        this.listaDataConversion = this.data.conversion
        this.inicializarTabla()
        this.tabla.resizeTable(400);
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'Unidad pro.', prop: 'descripcion', width: 100},
            {name: 'Unidad Dosificacion', prop: 'unidad_dosificacion', width: 100},
            {name: 'Factor de conversion', prop: 'factor_conversion', width: 100},
            {name: 'Eliminar', width: 50},
        ];
        this.dataConversion.cols = columns;
    }

    async validaTitulo(valida){
        this.mnsje = ''
        if (!valida) {
            this.mnsje = 'No tiene permisos de modificar'
            return this.mnsje
        }
        return this.mnsje
    }

}
