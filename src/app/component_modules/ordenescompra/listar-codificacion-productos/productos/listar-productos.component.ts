import { Component, Inject, OnInit, AfterViewInit, ElementRef, ViewChild } from "@angular/core";
import { Router } from '@angular/router';
import Tabla from '../../../../helpers_g/tabla';
import { CodificacionProductosService } from '../../../../services/ordenescompra/codificacion-productos/codificacionProductos.service'
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';
import  ComunicacionesService  from '../../../../services/comunicaciones.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import  { NgDialogAnimationService }  from '../../../../services/dialog.service';
import { FormProductos } from './form-productos/form-productos.component'
import { FormCreacion } from './form-creacion/form-creacion.component'
import { timer } from 'rxjs';

@Component({
    selector: 'app-listar-productosCP',
    templateUrl: './listar-productos.component.html',
    styleUrls: ['./listar-productos.component.scss']
})

export class ListarProductosCPComponent implements OnInit, AfterViewInit {

    @ViewChild('my_table_3', { static: false, read: ElementRef }) my_table_3: ElementRef;
    listaProductosCP: any
    productosCP: any = { cols: [], allColumns: [] }
    opened_: boolean;
    codigoProducto: any = ''
    descripcion: any = ''
    listaGruposCP: any
    valueGrupo: any = {grupo_id: ''}
    listaPerfilTeraputicoCP: any
    valuePerfilTerapeutico: any = {cod_anatomofarmacologico: ''}
    tiposProductos = [{viewValue: '--- Seleccionar ---',value: undefined},{viewValue: 'Regulado',value: 1},{viewValue: 'No Regulado',value: 0},]
    valueTipoProducto: any = ''
    codigoBarras: any = ''
    mnsje: any
    tiposProducto: Array<any> = [
        {name: 'Todos',class: '_bg_primary', id: ''},
        {name: 'Normales',class: '_bg_success', id: '1', cod: 'N'},
        {name: 'Alto Costo',class: '_bg_danger', id: '2', cod: 'A'},
        {name: 'Controlados',class: '_bg_info', id: '3', cod: 'C'},
        {name: 'Insumos',class: '_bg_warning', id: '4', cod: 'I'},
        {name: 'Neveras',class: '_bg_secondary', id: '5', cod: 'Ne'},
        {name: 'Nutricional',class: '_bg_info', id: '8', cod: 'Nu'},
        {name: 'Gerencia',class: '_bg_info', id: '9', cod: 'Ge'},
    ];
    ReadMore: boolean = true
    visible: boolean = false
    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.codificacion_productos.opciones
    loading: boolean = false;

    constructor(private router: Router,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
        private _snackBar: SnackBarService,
        private comunicacionesService:ComunicacionesService,
        public dialog: NgDialogAnimationService,
    ){}

    async ngOnInit() {
        await this.listarGrupos()
        await this.listarPerfilTeraputicos()
        this.listaProductosCreadosBuscados()
        this.subscribeOpenedMenu()
        this.inicializarTabla()
        this.tabla.resizeTable(600);
        await this.ngAfterViewInit();
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'CODIGO', prop: 'codigo_producto', porcent: 14},
            {name: 'GRUPO', prop: 'grupo', porcent: 9},
            {name: 'CLASE', prop: 'clase', porcent: 10},
            {name: 'DESCRIPCION', prop: 'descripcion_full', porcent: 26},
            {name: 'Princ.Activo/SubClase', prop: 'subclase', porcent: 11},
            {name: 'IVA', prop: 'iva', porcent: 5.5},
            {name: 'MDTO', prop: 'sw_medicamento', porcent: 8},
            {name: 'REGULADO', prop: 'producto_regulado', porcent: 10.5},
            {name: 'MODIFICAR', prop: 'modificar', porcent: 9.5},
            {name: 'F.C', prop: 'conversion', porcent: 6},
            {name: 'ESTADO', prop: 'estadoInactivar', porcent: 9},
            {name: 'LOG', porcent: 7},
        ];
        this.productosCP.cols = columns;
    }

    async opciones(estado, obj){
        let data = {
            codProducto: obj.codigo_producto,
            estado: estado
        }

        const response = await this.CPService.post('actulizaEstadoProducto', data)
        if(this._snackBar.valError(response)) return;
        if (!response.error) {
            this._snackBar.open('Se actualizo el estado correctamente', 's')
            await this.listaProductosCreadosBuscados()
        }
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

    obtenerTipoProdcucto(id){
        return this.tiposProducto.find((item) => item.id == id);
    }

    async listaProductosCreadosBuscados(){
        this.loading = true;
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
        console.log("this.listaProductosCP ----------------------- ", this.listaProductosCP);

        this.loading = false;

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

    obtenerLogs(obj){

        const dialogRef = this.dialog.open(LogsCP, {
            data: obj,
            maxWidth: '97vw',
            width: '100%',
            panelClass:'icon-outside',
            animation: { to: 'bottom' }});
        dialogRef.afterClosed().subscribe(async result => { })
    }

    formProductos(obj){
        let formProductos = {
            producto: obj,
            valida: false,
            estado: 1
        }

        const dialogRef = this.dialog.open(FormProductos, {
            data: formProductos,
            maxWidth: '85vw',
            maxHeight: '85vh',
            height: '100%',
            width: '100%',
            panelClass:'icon-outside',
            animation: { to: 'bottom' }})
        dialogRef.afterClosed().subscribe(async result => {
            console.log("aqui pasa algo ----------------------------------- ");

            this.codigoProducto = obj.codigo_producto
            // setTimeout(await this.listaProductosCreadosBuscados() , 2000);


            timer(1000).subscribe(async () => {
                await this.listaProductosCreadosBuscados()
            });
        })
    }

    formCreacion(obj){

        const dialogRef = this.dialog.open(FormCreacion, {
            data: obj,
            maxWidth: '38vw',
            maxHeight: '30vh',
            height: '100%',
            width: '100%',
            panelClass:'icon-outside',
            animation: { to: 'bottom' }});
        dialogRef.afterClosed().subscribe(async result => { })
    }

    ngAfterViewInit(): void {
        const item = this.my_table_3.nativeElement;
        new ResizeObserver((entries) => {
            this.productosCP.cols = this.tabla.responseTabla(this.productosCP.cols, entries);
        }).observe(item);
    }

}


// -------------- \\// -------------- \\// -------------- \\// -------------- \\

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
    factorConversion: string = ''; // Debes inicializarlo como string para permitir el filtrado numérico.
    listaUnidadDosificacion: any
    valueUnidadDocicifacion: any

    constructor(public dialogRef: MatDialogRef<factorConversion>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
    ){}

    async ngOnInit(){
        this.codigoProducto = this.data.codigo_producto
        this.descripcion = this.data.descripcion + " " + this.data.presentacion + " | "+ this.data.presentacion_comercial + " " + this.data.clase
        await this.listaProductosCreadosBuscados()
        this.inicializarTabla()
        this.tabla.resizeTable(400);
        await this.listarUnidadDosificacion()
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

    onInputChange(event: any) {
        // Filtrar y mantener solo los caracteres numéricos
        this.factorConversion = event.target.value.replace(/[^0-9]/g, '');
    }

    onKeyDown(event: any) {
        // Permitir eliminar y otras teclas de control
        const allowedKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Delete'];
        if (allowedKeys.indexOf(event.key) !== -1) {
          return;
        }

        // Permitir solo números del teclado numérico o las teclas de número
        const isNumber = /^[0-9]$/i.test(event.key);
        if (!isNumber) {
          event.preventDefault();
        }
    }

    async listaProductosCreadosBuscados(){
        let obj = {
            codigoProducto: this.codigoProducto,
        }

        const response = await this.CPService.get('listaProductosCreadosBuscados', obj)
        if(this._snackBar.valError(response)) return;
        this.listaDataConversion = response.payload[0].conversion
    }

    async validaTitulo(valida){
        this.mnsje = ''
        if (!valida) {
            this.mnsje = 'No tiene permisos de modificar'
            return this.mnsje
        }
        return this.mnsje
    }

    async guardarFactor(){

        if (this.valueUnidadDocicifacion === undefined || this.valueUnidadDocicifacion?.descripcion === '') {
            this._snackBar.open('Se debe seleccionar unidad de docificacion', 'e')
        }else if (this.factorConversion.trim() === '') {
            this._snackBar.open('Se debe ingresar un valor en factor de conversion', 'e')
        }else{

            let obj = {
                codProducto: this.data.codigo_producto,
                codUnidad: this.data.unidad_id,
                dosificacion: this.valueUnidadDocicifacion?.descripcion,
                factorConversion: this.factorConversion
            }

            const response = await this.CPService.post('insertFactorConversional', obj)
            if(this._snackBar.valError(response)) return;
            if (!response.error) {
                this._snackBar.open('Se guardo el factor correctamente', 's')
                await this.listaProductosCreadosBuscados()
                this.inicializarTabla()
                this.tabla.resizeTable(400);
            }
        }
    }

    async eliminarFactor(obj){
        let obj1 = {
            codProducto: this.data.codigo_producto,
            codUnidad: this.data.unidad_id,
            dosificacion: obj.unidad_dosificacion,
        }

        const response = await this.CPService.post('eliminarFactorCon', obj1)
        if(this._snackBar.valError(response)) return;
        if (!response.error) {
            this._snackBar.open('Se elimino correctamente', 's')
            await this.listaProductosCreadosBuscados()
            this.inicializarTabla()
            this.tabla.resizeTable(400);
        }
    }

    asignar(campo:string, $event){
        this[campo] = $event;
    }

    async listarUnidadDosificacion(){
        const response = await this.CPService.get('listarUnidadDosificacion', {})
        if(this._snackBar.valError(response)) return;
        this.listaUnidadDosificacion = response.payload
    }


}


// -------------- \\// -------------- \\// -------------- \\// -------------- \\

@Component({
    selector: 'app-logs-CP',
    templateUrl: './logs-CP.html'
})

export class LogsCP implements OnInit {

    listaLogs: any
    logsCp: any = { cols: [], allColumns: [] }

    constructor(public dialogRef: MatDialogRef<factorConversion>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        private CPService: CodificacionProductosService,
    ){}

    async ngOnInit(){
        this.listarLogsProductos()
        this.inicializarTabla()
        this.tabla.resizeTable(400);
    }

    async listarLogsProductos(){
        const response = await this.CPService.get('listarLogsProductos', {codigo_producto: this.data})
        if(this._snackBar.valError(response)) return;
        this.listaLogs = response.payload
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'Grupo', prop: 'grupo', width: 200},
            {name: 'Clase', prop: 'clase', width: 120},
            {name: 'Subclase', prop: 'subclase', width: 400},
            {name: 'Consecutivo', prop: 'producto_id', width: 80},
            {name: 'Codigo Producto', width: 110},
            {name: 'Descripcion', prop: 'descripcion', width: 130},
            {name: 'Descripcion Abrv', prop: 'descripcion_abreviada', width: 180},
            {name: 'DCI', prop: 'dci_id', width: 500},
            {name: 'Cod Cum', prop: 'codigo_cum', width: 100},
            {name: 'Cod Alterno', prop: 'codigo_alterno', width: 80},
            {name: 'Cod Barras', prop: 'codigo_barras', width: 110},
            {name: 'Fabricante', prop: 'fabricante', width: 100},
            {name: 'Pais Fabri', prop: 'pais', width: 100},
            {name: 'Produc Pos', prop: 'sw_pos', width: 80},
            {name: 'Acuerdo 029 Pos', prop: 'cod_acuerdo228_id', width: 100},
            {name: 'Rips no pos', prop: 'rips_no_pos', width: 80},
            {name: 'Unidad Medida x Cantidad', prop: 'descripcion_unidad', width: 170},
            {name: 'Presentacion Comercial', prop: 'cantidad', width: 150},
            {name: 'Perfil Terapeutico', prop: 'anatofarmacologico', width: 250},
            {name: 'Cod Mensaje', prop: 'mensaje_id', width: 100},
            {name: 'Cod Min Defensa', prop: 'codigo_mindefensa', width: 120},
            {name: 'Reg Invima', prop: 'codigo_invima', width: 110},
            {name: 'F.V R.Invima', prop: 'vencimiento_codigo_invima', width: 100},
            {name: 'Titular R Invima', prop: 'titular', width: 110},
            {name: '% iva', prop: 'porc_iva', width: 80},
            {name: 'Generico', prop: 'sw_generico', width: 80},
            {name: 'Venta Directa', prop: 'sw_venta_directa', width: 100},
            {name: 'T. de producto', prop: 'descripcion_tipo_producto', width: 100},
            {name: 'Cod Admi Presentacion', prop: 'cod_adm_presenta', width: 150},
            {name: 'Tratamientos Especiales', prop: 'sw_venta_directa', width: 160},
            {name: 'Regulado', prop: 'sw_generico', width: 80},
            {name: 'Editor', prop: 'usuario_modificador', width: 200},
            {name: 'F. Modificacion', prop: 'fecha_modificacion2', width: 200},
            {name: 'Version', prop: 'version', width: 100},
        ];
        this.logsCp.cols = columns;
    }




}
