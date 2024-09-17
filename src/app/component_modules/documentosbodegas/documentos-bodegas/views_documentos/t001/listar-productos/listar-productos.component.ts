import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from "@angular/router";
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';
import Tabla from 'src/app/helpers_g/tabla';
import Texto from 'src/app/helpers_g/texto';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { T001Component } from '../t001.component';
import { T001Service } from 'src/app/services/bodegas/T001/t001.service';


@Component({
    selector: 'app-listar-productos-t001',
    templateUrl: './listar-productos.component.html',
    styleUrls: ['../t001.component.scss']
  })
  export class listarProductosT001 implements OnInit, AfterViewInit {

    // -------------------------- Variables + Constructor -------------------------- \\

    listaProductos: any
    page = {limit: this.tabla.limit-11, count: this.tabla.limit, offset: 0, pageSize: this.tabla.limit, number: 1}
    @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
    columnas:any = {...this.tabla.columnas}
    loading: boolean = false
    opened_:  boolean
    paginaActual: any = 1
    filtroBusqueda: string
    tiposBusqueda = [{ viewValue: 'Descripcion', value: '1'},{ viewValue: 'Codigo', value: '2'}]
    valueTipoBusqueda: any
    tiposProducto: Array<any> = [
        {name: 'Todos',class: '_bg_primary', id: '0'},
        {name: 'Normales',class: '_bg_success', id: '1', cod: 'N'},
        {name: 'Alto Costo',class: '_bg_danger', id: '2', cod: 'A'},
        {name: 'Controlados',class: '_bg_info', id: '3', cod: 'C'},
        {name: 'Insumos',class: '_bg_warning', id: '4', cod: 'I'},
        {name: 'Neveras',class: '_bg_secondary', id: '5', cod: 'Ne'},
        {name: 'Nutricional',class: '_bg_info', id: '8', cod: 'Nu'},
        {name: 'Gerencia',class: '_bg_info', id: '9', cod: 'Ge'},
    ];

    constructor(
        public dialogRef: MatDialogRef<T001Component>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private router: Router,
        public tabla: Tabla,
        public texto: Texto,
        private _snackBar: SnackBarService,
        private  service: T001Service,
        public dialog: MatDialog,
    ) {}


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        this.valueTipoBusqueda = this.tiposBusqueda.filter(item => item.value == '1')[0].value
        console.log("this.valueTipoBusqueda --------------------- ", this.valueTipoBusqueda);
        await this.listarProductos()
        this.subscribeOpenedMenu()
        this.inicializarTabla();
        // await this.obtenerCentrosUtilidadEmpresa()
        // this.valueCentroUtilidad = this.listaCentrosUtilidad.find(item => item.centro_utilidad_id == this.seleccionEmpresaCUBodega.centro_utilidad_id)
        // await this.obtenerBodegasEmpresaCentroUtilidad()
    }

    ngAfterViewInit(): void {
        const item = this.my_table_.nativeElement;
        new ResizeObserver((entries) => {
            this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
        }).observe(item);
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.paginaActual > event.offset + 1) {
            this.page.count -= this.page.limit
        }else{
            this.page.count += this.page.limit
        }
        this.paginaActual = event.offset + 1;
        await this.listarProductos();
        this.inicializarTabla();
    }

    async asignar(campo:string, $event){
        this[campo] = $event;
    }

    async adicionarProducto(row){
        console.log("adicionarProducto ------------------------------ ", row);        
    }

    obtenerTipoProdcucto(id){
        return this.tiposProducto.find((item) => item.id == id);
    }

    //-----------------------------------Tabla-----------------------------------//

    subscribeOpenedMenu(){
        this.service.comunicacionesService.opened_.subscribe(opened_ => {
            this.opened_ = opened_;
            this.tabla.resizeTable(600);
        })
    }

    inicializarTabla() {
        let columns: any = [
            { name: 'Codigo', prop: 'codigo_producto', porcent: 5, initialIndex: 0 },
            { name: 'Descripcion', prop: 'descripcion', porcent: 30, initialIndex: 1 },
            { name: 'Lote', prop: 'lote', porcent: 5, initialIndex: 1 },
            { name: 'Fecha Vencimiento', prop: 'fecha_vencimiento', porcent: 5.5, initialIndex: 3 },
            { name: 'Forma', prop: 'concentracion', porcent: 1, initialIndex: 4 },
            { name: 'Concen', prop: 'concentracion', porcent: 1, initialIndex: 5 },
            { name: 'Unidad', prop: 'descripcion_unidad', porcent: 1, initialIndex: 6 },
            { name: 'Existencia', prop: 'existencia', porcent: 2, initialIndex: 6 },
            { name: 'Costo', prop: 'costo', porcent: 0.5, initialIndex: 6 },
            { name: 'Cantidad', prop: 'cantida_ingresada', porcent: 1.5, initialIndex: 6 },
            { name: 'Opciones', porcent: 1.2, initialIndex: 6 },
        ];
        this.columnas.cols = columns;
    }



    //---------------------------------Servicios---------------------------------//

    async listarProductos(){
        let obj = {
            page: this.paginaActual,
            pageSize: this.page.limit,
            bodegaIdSeleccionada: this.data.bodegaIdSeleccionada,
            terminoBusqueda: this.filtroBusqueda
        }
        this.service.comunicacionesService.showLoader()
        let result = await this.service.get('listarProductos', obj)
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(result)) return []
        result.payload.forEach(element => {
            element.cantida_ingresada = 0
        });
        return this.listaProductos = result.payload
    }
}