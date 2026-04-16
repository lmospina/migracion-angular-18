import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import Tabla from '../../../../helpers_g/tabla';
import Form from '../../../../helpers_g/form';
import { kardexService } from '../../../../services/kardex/kardex.service'
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import  ComunicacionesService  from '../../../../services/comunicaciones.service';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { verMovimientosAdministrador } from './ver-movimientos/ver-movimientos-administrador.component';
import { modificarLotes } from './modificar-lotes/modificar-lotes.component';

@Component({
    selector: 'app-movimientos',
    templateUrl: './movimientos.component.html',
    styleUrls: ['./movimientos.component.scss']
})

export class movimientos implements OnInit, AfterViewInit {

    productosM: any = {cols: [], allColumns: [] }
    listadoProductosMvmientos: any
    empresaId: any
    centroUtilidadId: any
    bodegaId: any
    filtroBusqueda: string = ''
    tiposBusqueda = [
        { viewValue: 'Descripcion', value: '1', placeholder: 'Descripcion' },
        { viewValue: 'Molecula', value: '2', placeholder: 'Molecula' },
        { viewValue: 'Codigo', value: '3', placeholder: 'Codigo' }
    ]
    busquedaSeleccionada: any = '1'
    fechaInicial: string = "";
    fechaFinal: string = "";
    opened_: boolean;
    administrarColumnasAutorizaciones = { width_tabla: "100%", display_menu: "none" };
    timeout: any;
    @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.movimientos.opciones

    constructor(private kardexService: kardexService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public form: Form,
        public dialog: NgDialogAnimationService,
        private comunicacionesService:ComunicacionesService) {
            // this.setPage({offset: 0, pageSize: 5});
        }

    async ngOnInit(): Promise<void> {
        this.subscribeOpenedMenu()
        let data = JSON.parse(localStorage.getItem("data") || '{}');
        this.empresaId = data?.empresa_id;
        this.centroUtilidadId = data?.centro_utilidad_id;
        this.bodegaId = data?.bodega_id;
        await this.listarProductosMovimientos()
        this.inicializarTabla()
        this.tabla.resizeTable(600);
    }

    subscribeOpenedMenu(){
        this.comunicacionesService.opened_.subscribe(opened_ => {
          this.opened_ = opened_;
          this.tabla.resizeTable(600);
        })
    }


    toggle(col) {
        const isChecked = this.isChecked(col);

        if (isChecked) {
            const index = this.productosM.cols.findIndex(c => c.name === col.name);
            if (index !== -1) {
                // Guardar el índice de la columna eliminada
                col.removedIndex = index;
                this.productosM.cols = this.productosM.cols.filter(c => c.name !== col.name);
            }
        } else {
            if (col.removedIndex !== undefined) {
                // Insertar la columna de nuevo en su posición original
                this.productosM.cols.splice(col.removedIndex, 0, col);
                // Eliminar el índice de la columna removida
                delete col.removedIndex;
            } else {
                // Insertar la columna de nuevo al final de la lista
                this.productosM.cols.push(col);
            }
            // Reordenar las columnas según el índice inicial
            this.productosM.cols.sort((a, b) => a.initialIndex - b.initialIndex);
        }
    }

    isChecked(col) {
        return this.productosM.cols.some(c => c.name === col.name);
    }

    administrarVisibilidad(administrarColumnas) {
        administrarColumnas.width_tabla = (administrarColumnas.width_tabla == "100%") ? "calc(100% - 200px)" : "100%";
        administrarColumnas.display_menu = (administrarColumnas.display_menu == "none") ? "block" : "none";
        this.tabla.resizeTable(100);
    }

    async listarProductosMovimientos(){
        let obj = {
            empresa_Id: this.empresaId,
            centroUtilidad_Id: this.centroUtilidadId,
            bodega_Id: this.bodegaId,
            filtroBusqueda: this.filtroBusqueda,
            tipoBusqueda: this.busquedaSeleccionada
        }
        const response = await this.kardexService.listarProductosMovimientos(obj)
        if(this._snackBar.valError(response)) return;
        this.listadoProductosMvmientos = response.payload
    }

    async buscadorMovimientos(event){
        if (this.form.enterOrNoButton(event.which)) {
            await this.listarProductosMovimientos()
            this.inicializarTabla()
            this.tabla.resizeTable(600);
        }
    }

    inicializarTabla() {
        let columns: any = [
            { name: 'Codigo', prop: 'codigo_producto', porcent: 11.5, initialIndex: 0 },
            { name: 'Producto', prop: 'descripcion_producto', porcent: 38, initialIndex: 1 },
            { name: 'Cum', prop: 'codigo_cum', porcent: 8, initialIndex: 2 },
            { name: 'Stock', prop: 'existencia', porcent: 8, initialIndex: 3 },
            { name: 'P.Reg', prop: 'precio_regulado', porcent: 8, initialIndex: 4 },
            { name: 'Costo', prop: 'costo', porcent: 8, initialIndex: 5 },
            { name: 'C.U.C', prop: 'costo_ultima_compra', porcent: 7, initialIndex: 6 },
            { name: 'Invima', prop: 'codigo_invima', porcent: 10, initialIndex: 7 },
            { name: 'Iva', prop: 'porc_iva', porcent: 5, initialIndex: 8 },
            { name: 'más', prop: 'opciones', porcent: 5, initialIndex: 9 }
        ];
        this.productosM.cols = [...columns];
        this.productosM.allColumns = [...columns];
    }

    ngAfterViewInit(): void {
        const item = this.my_table_.nativeElement;
        new ResizeObserver((entries) => {
            this.productosM.cols = this.tabla.responseTabla(this.productosM.cols, entries);
        }).observe(item);
    }

    asignar(model: string, event: any) {
        this[model] = event;
    }

    seleccionEmpresaCuBg(){
        let data = {
            empresaId: this.empresaId,
            centroUtilidadId: this.centroUtilidadId,
            bodegaId: this.bodegaId
        }

        const dialogRef = this.dialog.open(seleccionEmpresaCuBg, {data: data,maxWidth: '23vw',maxHeight: '60vh',height: '100%',width: '100%',disableClose: true, animation: { to: 'bottom' }});

        dialogRef.afterClosed().subscribe(async result => {
            if (result.event == 'Aceptar') {
                this.empresaId = result.empresaSeleccionada
                this.centroUtilidadId = result.centroUtilidadSeleccionado
                this.bodegaId = result.bodegaSeleccionada
                await this.listarProductosMovimientos()
            }else{
                console.log("NO!! Actualiza lista -----------");
            }
        })
    }

    async obtenerOpciones(opcion, obj) {

        let data = {
            dataProducto: obj,
            fechaInicial: this.fechaInicial,
            fechaFinal: this.fechaFinal,
            datosMovimientosProductos: '',
            listarMovimientosProductos: [],
            listarPendientesFarmacias: [],
            listarPendientesClientes: [],
            listarPendientesOrdenCompra: []
        }

        if (opcion == 1) {

            const dialogRef = this.dialog.open(verMovimientosAdministrador, {
                data: data,maxWidth: '97vw',
                maxHeight: '95vh',
                height: '100%',
                width: '100%',
                animation: { to: 'left' }});
            dialogRef.afterClosed().subscribe(async result => { })

        }else if (opcion == 2){

            const dialogRef = this.dialog.open(modificarLotes, {
                data: data,
                maxWidth: '55vw',
                width: '100%',
                height: '95%',
                disableClose: true,
                panelClass:'icon-outside',
                animation: { to: 'bottom' }});
            dialogRef.afterClosed().subscribe(async result => { })

        }else if (opcion == 3){

            const dialogRef = this.dialog.open(movimientosLogs, {
                data: data,
                maxWidth: '60vw',
                // maxHeight: '50vh',
                // height: '100%',
                width: '100%',
                panelClass:'icon-outside',
                animation: { to: 'bottom' }});
            dialogRef.afterClosed().subscribe(async result => { })

        }
    }

    ngOnDestroy() {}

}


@Component({
    selector: 'app-movimientos-seleccion',
    templateUrl: './seleccion-empresa-cu-bg.html',
    styleUrls: ['./movimientos.component.scss']
})

export class seleccionEmpresaCuBg implements OnInit {

    empresas: any
    centrosUtilidad: any
    bodegas: any
    valueEmpresa: any
    valueCentroUtilidad: any
    valueBodega: any
    datos = JSON.parse(localStorage.getItem("data") || '{}');

    constructor(public dialogRef: MatDialogRef<seleccionEmpresaCuBg>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private kardexService: kardexService,
        private _snackBar: SnackBarService,
        public form: Form,){}

    async ngOnInit(){

        // this.valueEmpresa = {descripcion: this.datos.empresa_nombre, id: this.datos.empresa_id}
        // this.valueCentroUtilidad = {descripcion: this.datos.centro_utilidad_nombre, id: this.datos.centro_utilidad_id}
        // this.valueBodega = {descripcion: this.datos.bodega_nombre, id: this.datos.bodega_id}
        await this.listarEmpresas()
        this.valueEmpresa = this.empresas.find(item => item.id == this.data.empresaId)
        await this.listarCentrosUtilidadEmpresa()
        this.valueCentroUtilidad = this.centrosUtilidad.find(item => item.id == this.data.centroUtilidadId)
        await this.listarBodegasEmpresa()
        this.valueBodega = this.bodegas.find(item => item.id == this.data.bodegaId)

        console.log("this.valueEmpresa. ------------------------ ", this.valueEmpresa, '\nvalueCentroUtilidad ------------------------ ', this.valueCentroUtilidad, '\nvalueBodega -------------------- ', this.valueBodega);
        // this.valueEmpresas = this.listaEmpresas.find(item => item.empresa_id === this.data.farmacia_id.trim())
    }

    async asignar(campo:string, $event){
        this[campo] = $event;

        if (campo == 'valueEmpresa') {
            await this.listarCentrosUtilidadEmpresa()
            this.valueBodega = undefined
        }else if (campo == 'valueCentroUtilidad'){
            await this.listarBodegasEmpresa()
        }
    }

    async listarEmpresas(){
        const response = await this.kardexService.listarEmpresas({})
        if(this._snackBar.valError(response)) return;
        this.empresas = response.payload
    }

    async listarCentrosUtilidadEmpresa(){
        let obj = {
            empresaSeleccionada: this.valueEmpresa.id
        }
        const response = await this.kardexService.listarCentrosUtilidadEmpresa(obj)
        if(this._snackBar.valError(response)) return;
        this.centrosUtilidad = response.payload
    }

    async listarBodegasEmpresa(){
        let obj = {
            empresaSeleccionada: this.valueEmpresa.id,
            centroUtilidadSeleccionado: this.valueCentroUtilidad.id
        }
        const response = await this.kardexService.listarBodegasEmpresa(obj)
        if(this._snackBar.valError(response)) return;
        this.bodegas = response.payload
    }

    async aceptClick(event) {
        let obj = {
            event: event.target.textContent,
            empresaSeleccionada: this.valueEmpresa.id,
            centroUtilidadSeleccionado: this.valueCentroUtilidad.id,
            bodegaSeleccionada: this.valueBodega.id
        }
        this.dialogRef.close(obj);
    }

    cancelClick(event) {
        let obj = {event: event.target.textContent}
        this.dialogRef.close(obj);
    }
}


@Component({
    selector: 'app-movimientos-logs',
    templateUrl: './movimientos-logs.html'
})

export class movimientosLogs implements OnInit {

    movimientosLogs: any = {cols: [], allColumns: [] }
    listarMovimientosLogs: any
    codigoProducto: any
    empresaId: any
    centroUtilidadId: any
    bodegaId: any


    constructor(public dialogRef: MatDialogRef<movimientosLogs>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public tabla: Tabla,
        public dialog: MatDialog,
        private kardexService: kardexService,
        private _snackBar: SnackBarService,
        public form: Form,){}

    async ngOnInit(){
        this.codigoProducto = this.data.dataProducto.codigo_producto
        this.empresaId = this.data.dataProducto.empresa_id
        this.centroUtilidadId = this.data.dataProducto.centro_utilidad
        this.bodegaId = this.data.dataProducto.bodega

        await this.consultarMovimientosLogs()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    async consultarMovimientosLogs(){
        let obj = {
            codigoProducto: this.codigoProducto,
            empresaSeleccionada: this.empresaId,
            centroUtilidadSeleccionado: this.centroUtilidadId,
            bodegaSeleccionada: this.bodegaId,
        }

        const response = await this.kardexService.get('listarMovimientosLogs', obj)
        if(this._snackBar.valError(response)) return;
        this.listarMovimientosLogs = response.payload

    }

    inicializarTabla() {
        let columns:any = [
            {name: 'CODIGO', prop: 'codigo_producto', width: 100},
            {name: 'LOTE', prop: 'lote', width: 100},
            {name: 'USUARIO', prop: 'nombre', width: 150},
            {name: 'FECHA', prop: 'fecha_registro', width: 130},
            {name: 'FUNCION', prop: 'accion_id', width: 200},
            {name: 'ANTES', prop: 'cantidad_antes', width: 100},
            {name: 'ACTUAL', prop: 'actual', width: 100},
            {name: 'FECHA VENCIMIENTO', prop: 'fecha_vencimiento', width: 150}
        ];
        this.movimientosLogs.cols = columns;
        this.movimientosLogs.allColumns = columns;
    }

}
