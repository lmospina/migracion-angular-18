import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA, MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef } from '@angular/material/legacy-dialog';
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

    doc_tmp_id: number = 0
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
    fecha_reg: string;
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
        console.log("this.data ------------------------- ", this.data);

        this.doc_tmp_id = this.data.doc_tmp_id
        this.valueTipoBusqueda = this.tiposBusqueda.filter(item => item.value == '1')[0].value
        await this.listarProductos()
        this.subscribeOpenedMenu()
        this.inicializarTabla();
        this.tabla.resizeTable(600);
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

        console.log("adicionarProducto --------------------------------- ", row);


        if (row.cantida_ingresada <= row.existencia) {

            if (this.doc_tmp_id > 0) {

                await this.addItemDocTemporal(row)

                this.dialogRef.close({doc_tmp_id: this.doc_tmp_id})

            }else if(this.doc_tmp_id == 0){

                let result = await this.isExistenciaEnBodegaDestino(row)

                if (result.error) {
                    return
                }else{
                    await this.newDocTemporal()

                    await this.addItemDocTemporal(row)

                    this.dialogRef.close({doc_tmp_id: this.doc_tmp_id, fecha_reg: this.fecha_reg})
                }

            }
        }else{
            this._snackBar.open('La cantidad ingresa no puede ser mayor a las existencias del producto','e')
        }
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
            terminoBusqueda: this.filtroBusqueda,
            valueTipoBusqueda: this.valueTipoBusqueda
        }
        this.service.comunicacionesService.showLoader()
        let result = await this.service.get('listarProductos', obj)
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(result)) return []
        result.payload.forEach(element => {
            element.cantida_ingresada = 0
        });

        if (this.data.listaProductosSeleccionados?.length > 0) {
            console.log("Si llegaron producto seleccionado ------------------------");
            const productosFiltrados = result.payload.filter(producto => {
                return !this.data.listaProductosSeleccionados.some(seleccionado =>
                  seleccionado.codigo_producto === producto.codigo_producto &&
                  seleccionado.lote === producto.lote &&
                  seleccionado.fecha_vencimiento === producto.fecha_vencimiento
                );
            });
            return this.listaProductos = productosFiltrados
        }else{
            console.log("no hay ningun producto seleccionado ------------------------");
            return this.listaProductos = result.payload
        }

    }

    async isExistenciaEnBodegaDestino(row){
        this.service.comunicacionesService.showLoader()
        let obj = {
            codProducto: row.codigo_producto,
            centro: this.data.centroUtilidadIdSeleccionada,
            bodega: this.data.bodegaIdSeleccionada,
        }
        let result = await this.service.get('isExistenciaEnBodegaDestino', obj)
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(result)) return {error: true}
        return result
    }

    async newDocTemporal(){
        this.service.comunicacionesService.showLoader()
        let obj = {
            observacion: this.data.valueObservacion,
            centroSeleccionado: this.data.centroUtilidadIdSeleccionada,
            bodegaSeleccionada: this.data.bodegaIdSeleccionada,
            bodegasDocId: this.data.bodegasDocId
        }
        let result = await this.service.post('newDocTemporal', obj)
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(result)) return []
        this.fecha_reg = result.payload[0].fecha_reg
        return this.doc_tmp_id = result.payload[0].doc_tmp_id
    }

    async addItemDocTemporal(row){
        this.service.comunicacionesService.showLoader()
        let obj = {
            observacion: this.data.valueObservacion,
            bodegasDocId: this.data.bodegasDocId,
            producto: row,
            docTmpId: this.doc_tmp_id
        }
        let result = await this.service.post('addItemDocTemporal', obj)
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(result)) return []
        return result
    }
}
