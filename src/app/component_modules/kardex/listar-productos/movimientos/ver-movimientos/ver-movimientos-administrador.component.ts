import { Component, Inject, OnInit, Input, Injectable, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import Tabla from '../../../../../helpers_g/tabla';
import Form from '../../../../../helpers_g/form';
import { kardexService } from '../../../../../services/kardex/kardex.service'
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';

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

    totalEntradas: any = 0
    totalSalidas: any = 0
    existencias: any = 0
    descuadre: any = 0

    constructor(private kardexService: kardexService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public form: Form,
        public dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialogRef: MatDialogRef<verMovimientosAdministrador>) { }

    async ngOnInit(): Promise<void> {
        await this.listarMovimientosProductos()
        await this.listarPedidosPendientesClientes()
        await this.listarPedidosPendientesFarmacias()
        await this.listarPedidosPendientesOC()
        this.tabs.push({ index: 0, title: 'Movimientos', tabKey: 'step1'});
        this.tabs.push({ index: 1, title: 'Pendientes Farmacias', tabKey: 'step2' });
        this.tabs.push({ index: 2, title: 'Pendientes Clientes', tabKey: 'step3' });
        this.tabs.push({ index: 3, title: 'Pendientes Ordenes De Compra', tabKey: 'step4' });

    }

    tabChange(event) {
        const tab = this.tabs[event.index];
        this.index = event.index
    }

    async listarMovimientosProductos(){
        this.kardexService.comunicacionesService.showLoader()
        let obj = {
            empresaSeleccionada: this.data.dataProducto.empresa_id,
            centroUtilidadSeleccionado: this.data.dataProducto.centro_utilidad,
            bodegaSeleccionada: this.data.dataProducto.bodega,
            codigoProducto: this.data.dataProducto.codigo_producto,
            fechaInicial: this.data.fechaInicial,
            fechaFinal: this.data.fechaFinal
        }

        const response = await this.kardexService.get('listarMovimientosProductos', obj)
        this.kardexService.comunicacionesService.hideLoader()
        if(this._snackBar.valError(response)) return;

        if (!response.error) {
            response.payload.forEach(item =>{
                item.cantidad = parseInt(item.cantidad)

                if (item.tipo_movimiento == 'E' || item.tipo_movimiento == 'T') {
                    item.cantidad_salidas = item.cantidad
                }else{
                    item.cantidad_entradas = item.cantidad
                }

                this.totalEntradas += item.cantidad_entradas
                this.totalSalidas += item.cantidad_salidas
            })
            this.data.listadoMovimientosProductos = response.payload
            this.data.datosMovimientosProductos = {totalEntradas: this.totalEntradas, totalSalidas: this.totalSalidas, descuadre: this.descuadre}
        }
    }


    async listarPedidosPendientesClientes(){
        this.kardexService.comunicacionesService.showLoader()
        let obj = {
            empresaSeleccionada: this.data.dataProducto.empresa_id,
            bodegaSeleccionada: this.data.dataProducto.bodega,
            codigoProducto: this.data.dataProducto.codigo_producto
        }

        const response = await this.kardexService.listarPedidosPendientesClientes(obj)
        this.kardexService.comunicacionesService.hideLoader()
        if(await this._snackBar.valError(response)) return;

        if (!response.error) {
            this.data.listarPendientesClientes = response.payload
        }
    }

    async listarPedidosPendientesOC(){
        this.kardexService.comunicacionesService.showLoader()
        let obj = {
            empresaSeleccionada: this.data.dataProducto.empresa_id,
            codigoProducto: this.data.dataProducto.codigo_producto
        }

        const response = await this.kardexService.listarPedidosPendientesOC(obj)
        this.kardexService.comunicacionesService.hideLoader()
        if(await this._snackBar.valError(response)) return;

        if (!response.error) {
            this.data.listarPendientesOrdenCompra = response.payload
        }
    }

    async listarPedidosPendientesFarmacias(){
        this.kardexService.comunicacionesService.showLoader()
        let obj = {
            empresaSeleccionada: this.data.dataProducto.empresa_id,
            bodegaSeleccionada: this.data.dataProducto.bodega,
            codigoProducto: this.data.dataProducto.codigo_producto
        }

        const response = await this.kardexService.listarPedidosPendientesFarmacias(obj)
        this.kardexService.comunicacionesService.hideLoader()
        if(await this._snackBar.valError(response)) return;

        if (!response.error) {
            this.data.listarPendientesFarmacias = response.payload
        }
    }

}


// -------------- \\// -------------- \\// -------------- \\// -------------- \\

@Component({
    selector: 'app-ver-movimientos-productos',
    templateUrl: './ver-movimientos-productos.component.html',
    styleUrls: ['./ver-movimientos-administrador.component.scss']
})

export class verMovimientosProductos implements OnInit, AfterViewInit {

    movimientosProductos: any = {cols: [], allColumns: [] }
    listadoMovimientosProductos: any
    datosFiltrados: any = []
    tiposBusqueda = [
        { viewValue: 'Todos', value: '0', placeholder: 'Todos' },
        { viewValue: 'E - Egreso', value: 'E', placeholder: 'E - Egreso' },
        { viewValue: 'I - Ingreso', value: 'I', placeholder: 'I - Ingreso' }
    ]
    busquedaSeleccionada: any
    totalEntradas: any = 0
    totalSalidas: any = 0
    existencias: any = 0
    descuadre: any = 0
    filtroGlobal: any = ''
    @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
    // pick = <Target, KeysToPick extends keyof Target>(
    //     targetObj: Target,
    //     keys: KeysToPick[]
    // ) => keys.reduce((acc, key) => ({ ...acc, [key]: targetObj[key] }), {})

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public form: Form,
    ){ }

    ngAfterViewInit(): void {
        const item = this.my_table_.nativeElement;
        new ResizeObserver((entries) => {
            this.movimientosProductos.cols = this.tabla.responseTabla(this.movimientosProductos.cols, entries);
        }).observe(item);
    }

    async ngOnInit(): Promise<void> {
        this.existencias = this.data.dataProducto.existencia
        this.datosFiltrados = this.data.listadoMovimientosProductos
        this.totalEntradas = this.data.datosMovimientosProductos.totalEntradas
        this.totalSalidas = this.data.datosMovimientosProductos.totalSalidas
        this.descuadre = this.data.datosMovimientosProductos.descuadre

        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    // exportToCsv() {
    //     // Definir las claves que deseas incluir en el CSV
    //     const keysToInclude = ['tipo_movimiento', 'fecha', 'prefijo', 'numero', 'cantidad_entradas', 'cantidad_salidas', 'stock_actual', 'costo', 'valor', 'lote', 'fecha_vencimiento', 'nombre','detalle'];

    //     // Generar la cabecera del CSV
    //     const csvHeader = keysToInclude.join(';');

    //     // Generar el cuerpo del CSV
    //     const csvBody = this.datosFiltrados.map(obj => {
    //         // Usar la función pick para seleccionar solo las claves especificadas
    //         const pickedObj = this.pick(obj, keysToInclude);
    //         return keysToInclude.map(key => {
    //             // Si la clave es 'detalle' y contiene un objeto no vacío
    //             if (key === 'detalle' && typeof pickedObj[key] === 'object' && Object.keys(pickedObj[key]).length > 0) {
    //                 // Convertir el objeto en una cadena CSV, separando cada propiedad con ';'
    //                 return Object.entries(pickedObj[key]).map(([k, v]) => `${k}:${v}`).join(';');
    //             } else {
    //                 // Para otros campos, simplemente agregar el valor como está
    //                 return pickedObj[key];
    //             }
    //         }).join(';');
    //     }).join('\n');

    //     // Unir la cabecera y el cuerpo del CSV
    //     const csvData = csvHeader + '\n' + csvBody;

    //     // Crear el Blob y descargar el archivo CSV
    //     const blob = new Blob([csvData], { type: 'text/csv' });
    //     const url = window.URL.createObjectURL(blob);
    //     const link = document.createElement('a');
    //     link.href = url;
    //     link.download = 'movimientos.csv';
    //     link.click();
    // }

    filtrerTable(){
        this.datosFiltrados = this.data.listadoMovimientosProductos
        if (this.busquedaSeleccionada != '0') {
            this.datosFiltrados = this.datosFiltrados.filter(filtro => filtro.tipo_movimiento == this.busquedaSeleccionada)
        }else{
            this.datosFiltrados = this.data.listadoMovimientosProductos
        }
    }

    tablaFiltroGlobal(){
        if (!this.filtroGlobal) {
            // Si el término de búsqueda está vacío, muestra todos los datos
            this.datosFiltrados = this.data.listadoMovimientosProductos
        }else{
            // Filtra los datos basados en el término de búsqueda
            this.datosFiltrados = this.data.listadoMovimientosProductos.filter(row => {
                return Object.values(row).some(val => {
                    if (typeof val === 'object' && val !== null) {
                        // Si el valor es un objeto y no es null, busca en sus propiedades
                        return Object.values(val).some(innerVal => {
                        if (innerVal === null) {
                            return false; // Maneja el caso de valores null en el objeto
                        }
                        return innerVal.toString().toLowerCase().includes(this.filtroGlobal.toLowerCase());
                        });
                    } else {
                        // Si no es un objeto, maneja el caso normal
                        if (val === null) {
                            return false; // Maneja el caso de valores null
                        }
                        return val.toString().toLowerCase().includes(this.filtroGlobal.toLowerCase());
                    }
                });
            });
        }

    }

    async asignar(campo:string, $event){
        this[campo] = $event;
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'T M', prop: 'tipo_movimiento', porcent: 2},
            {name: 'Fecha', prop: 'fecha', porcent: 7},
            {name: 'Numero', porcent: 4},
            {name: 'Terceros', prop: 'detalle', porcent: 25},
            {name: 'Entradas', prop: 'cantidad_entradas', porcent: 3},
            {name: 'Salidas', prop: 'cantidad_salidas', porcent: 3},
            {name: 'Existencias', prop: 'stock_actual', porcent: 4},
            {name: 'Costo', prop: 'costo', porcent: 4},
            {name: 'P. Venta', prop: 'valor', porcent: 4},
            {name: 'Lote', prop: 'lote', porcent: 5},
            {name: 'Fecha V', prop: 'fecha_vencimiento', porcent: 5},
            {name: 'Usuario', prop: 'nombre', porcent: 10}
        ];
        this.movimientosProductos.cols = columns;
        this.movimientosProductos.allColumns = columns;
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

    pendientesFarmacias: any = {cols: [], allColumns: [] }
    listadoPendientesFarmacias: any

    constructor(private kardexService: kardexService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public form: Form,){ }

    ngOnInit(): void {
        this.listadoPendientesFarmacias = this.data.listarPendientesFarmacias
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'Solicitud', prop: 'numero_pedido', width: 20},
            {name: 'Cant Solicitada', prop: 'cantidad_solicitada', width: 50},
            {name: 'Cant Pendiente', prop: 'cantidad_pendiente', width: 50},
            {name: 'Farmacia destino', prop: 'destino', width: 250},
            {name: 'Fecha pedido', prop: 'fecha_registro', width: 50},
            {name: 'Usuario', prop: 'usuario', width: 50},
            {name: 'Separador', prop: 'nombre_separador', width: 100},
            {name: 'Auditor', prop: 'nombre_auditor', width: 100},
            {name: 'Justificación separador', prop: 'justificacion_separador', width: 100},
            {name: 'Justificación auditor', prop: 'justificacion_auditor', width: 100},
        ];
        this.pendientesFarmacias.cols = columns;
        this.pendientesFarmacias.allColumns = columns;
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

    pendientesClientes: any = {cols: [], allColumns: [] }
    listadoPendientesClientes: any

    constructor(private kardexService: kardexService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public form: Form,){ }

    ngOnInit(): void {
        this.listadoPendientesClientes = this.data.listarPendientesClientes
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'Pedido', prop: 'numero_pedido', width: 20},
            {name: 'Cant Solicitada', prop: 'cantidad_solicitada', width: 50},
            {name: 'Cant Pendiente', prop: 'cantidad_pendiente', width: 50},
            {name: 'Cliente', prop: 'nombre_tercero', width: 250},
            {name: 'Fecha', prop: 'fecha_registro', width: 50},
            {name: 'Usuario', prop: 'usuario', width: 50},
            {name: 'Separador', prop: 'nombre_separador', width: 100},
            {name: 'Auditor', prop: 'nombre_auditor', width: 100},
            {name: 'Justificación separador', prop: 'justificacion_separador', width: 100},
            {name: 'Justificación auditor', prop: 'justificacion_auditor', width: 100},
        ];
        this.pendientesClientes.cols = columns;
        this.pendientesClientes.allColumns = columns;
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

    pendientesOC: any = {cols: [], allColumns: [] }
    listadoPendientesOC: any

    constructor(private kardexService: kardexService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public form: Form,){ }

    ngOnInit(): void {
        this.listadoPendientesOC = this.data.listarPendientesOrdenCompra
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    inicializarTabla() {
        let columns:any = [
            {name: 'Orden De Compra', prop: 'numero_orden_compra', width: 50},
            {name: 'Cant Solicitada', prop: 'cantidad_solicitada', width: 50},
            {name: 'Proveedor', prop: 'nombre_tercero', width: 250},
            {name: 'Fecha', prop: 'fecha_registro', width: 50},
            {name: 'Usuario', prop: 'usuario', width: 50},
        ];
        this.pendientesOC.cols = columns;
        this.pendientesOC.allColumns = columns;
    }

    ngOnDestroy() {}

}
