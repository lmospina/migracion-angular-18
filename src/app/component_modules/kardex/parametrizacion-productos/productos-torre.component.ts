import { AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import Tabla from 'src/app/helpers_g/tabla';
import Form from 'src/app/helpers_g/form';
import Texto from 'src/app/helpers_g/texto';
import { kardexService } from '../../../services/kardex/kardex.service'
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import  ComunicacionesService  from '../../../services/comunicaciones.service';
import  { NgDialogAnimationService }  from '../../../services/dialog.service';
import { modificarProductoTorre } from './modificar-producto/modificar-producto.component'
import { crearProductoDuplicado } from './crear-producto-duplicado/crear-producto-duplicado.component'
import { crearProductoUbicacion } from './crear-producto-ubicacion/crear-producto-ubicacion.component'
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';


@Component({
    selector: 'app-productos-torre',
    templateUrl: './productos-torre.component.html',
    styleUrls: ['./productos-torre.component.scss']
})

export class productosTorre implements OnInit, AfterViewInit {
    
    //--------------------------Variables y Constructor--------------------------//

    filtro: String
    columnas:any = {...this.tabla.columnas}
    listaProductos: Array<object> = []
    tiposBusqueda: Array<any> = [
        { text: "Descripcion", value: 1, placeholder: "Descripcion" },
        { text: "Codigo Producto", value: 2, placeholder: "Codigo Producto" }
    ]
    valueTipoBusqueda: any
    paginaActual: number = 1
    loading: boolean = false
    opened_:  boolean
    @ViewChild('my_table_', { static: false, read: ElementRef }) my_table_: ElementRef;
    page = {limit: this.tabla.limit-11, count: this.tabla.limit*2, offset: 0, pageSize: this.tabla.limit, number: 1}
    validacionPermisos: any = JSON.parse(localStorage.getItem('usuario')).modulosJson.movimientos.opciones

    constructor(
        private comunicacionesService:ComunicacionesService,
        private service:kardexService,
        private _snackBar: SnackBarService,
        public form: Form,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: NgDialogAnimationService,
    ) { }  


    //---------------------------------Funciones---------------------------------//

    async ngOnInit(): Promise<void> {
        this.valueTipoBusqueda = this.tiposBusqueda.find(item => item.value = 1)
        await this.buscarProductos()
        this.subscribeOpenedMenu()
        this.inicializarTabla();
        this.tabla.resizeTable(600);
    }

    ngAfterViewInit(): void {
        const item = this.my_table_.nativeElement;
        new ResizeObserver((entries) => {
            this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
        }).observe(item);
    }
    
    asignar(model: string, event: any) {
        this[model] = event;
    }

    toggle(col) {
        const isChecked = this.isChecked(col);
        if (isChecked) {
            const index = this.columnas.cols.findIndex(c => c.name === col.name);
            if (index !== -1) {
                col.removedIndex = index;
                this.columnas.cols = this.columnas.cols.filter(c => c.name !== col.name);
            }
        } else {
            if (col.removedIndex !== undefined) {
                this.columnas.cols.splice(col.removedIndex, 0, col);
                delete col.removedIndex;
            } else {
                this.columnas.cols.push(col);
            }
            this.columnas.cols.sort((a, b) => a.initialIndex - b.initialIndex);
        }
    }

    isChecked(col) {
        return this.columnas.cols.some(c => c.name === col.name);
    }

    async buscarProductos(){
        let obj = {
            page: this.paginaActual,
            pageSize: this.page.limit,
            tipo: this.valueTipoBusqueda.value,
            terminoBusqueda: this.filtro,
        }
        await this.listarProductosUbicaciones(obj)
    }

    async cambiarPagina(event: any): Promise<void> {
        if (this.paginaActual > event.offset + 1) {
            this.page.count -= this.page.limit
        }else{
            this.page.count += this.page.limit
        }
        this.paginaActual = event.offset + 1
        await this.buscarProductos()
    }

    async modificarProducto(row){
        const dialogRef = this.dialog.open(modificarProductoTorre,{
            data: row,
            maxWidth: '95vw',
            maxHeight: '45vh',
            width: '100%',
            height: '100%',
            animation: { to: 'top' },
            disableClose: false,
        })
    
        dialogRef.afterClosed().subscribe(async result => {
            await this.buscarProductos()
        })
    }

    async duplicarProducto(row){
        const dialogRef = this.dialog.open(crearProductoDuplicado,{
            data: row,
            maxWidth: '95vw',
            maxHeight: '45vh',
            width: '100%',
            height: '100%',
            animation: { to: 'top' },
            disableClose: false,
        })
    
        dialogRef.afterClosed().subscribe(async result => {
            await this.buscarProductos()
        })
    }

    async verificarProducto(row){

        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: 'Mensaje del Sistema', mensaje: 'Confirma que la Cantidad es la correcta ('+row.cantidad+')', _quitarBotones:false},
        });
    
        dialogRef.afterClosed().subscribe(async result => {
            let obj = {
                codigoProducto: row.codigo_producto,
                verificar: result,
                id_param_torreproducto: row.id_param_torreproducto
            }
            if (result) {
                await this.actualizarValidarCantidadProducto(obj)
                await this.buscarProductos()
            }
        })
    }

    async ingresarProducto(){
        const dialogRef = this.dialog.open(crearProductoUbicacion,{
            data: {},
            maxWidth: '95vw',
            maxHeight: '45vh',
            width: '100%',
            height: '100%',
            animation: { to: 'top' },
            disableClose: false,
        })
    
        dialogRef.afterClosed().subscribe(async result => {
            await this.buscarProductos()
        })
    }

    //-----------------------------------Tabla-----------------------------------//


    subscribeOpenedMenu(){
        this.comunicacionesService.opened_.subscribe(opened_ => {
            this.opened_ = opened_;
            this.tabla.resizeTable(600);
        })
    }

    inicializarTabla() {
        if (this.validacionPermisos.sw_modificar_crear) {
            let columns: any = [
                { name: 'Codigo', prop: 'codigo_producto', porcent: 4, initialIndex: 0 },
                { name: 'Descripcion', prop: 'descripcion', porcent: 38, initialIndex: 1 },
                { name: 'Responsable', prop: 'dueno_torre', porcent: 5, initialIndex: 2 },
                { name: 'Cantidad', prop: 'cantidad', porcent: 3, initialIndex: 3 },
                { name: 'Ubicacion', prop: 'ubicacion', porcent: 3, initialIndex: 4 },
                { name: 'Validacion', porcent: 0.2, initialIndex: 5 },
                { name: 'Opciones', porcent: 0.2, initialIndex: 6 },
            ];
            this.columnas.cols = columns;
        }else{
            let columns: any = [
                { name: 'Codigo', prop: 'codigo_producto', porcent: 4, initialIndex: 0 },
                { name: 'Descripcion', prop: 'descripcion', porcent: 38, initialIndex: 1 },
                { name: 'Responsable', prop: 'dueno_torre', porcent: 5, initialIndex: 2 },
                { name: 'Cantidad', prop: 'cantidad', porcent: 3, initialIndex: 3 },
                { name: 'Ubicacion', prop: 'ubicacion', porcent: 3, initialIndex: 4 },
                { name: 'Validacion', porcent: 0.2, initialIndex: 5 }
            ];
            this.columnas.cols = columns;

        }
    }


    //---------------------------------Servicios---------------------------------//

    async listarProductosUbicaciones(obj){
        this.loading = true
        let result = await this.service.get('listarProductosUbicaciones', obj)
        if(this._snackBar.valError(result)) return []
        this.loading = false
        this.listaProductos = result.payload
        this.inicializarTabla()
    }

    async actualizarValidarCantidadProducto(obj){
        this.service.comunicacionesService.showLoader()
        let result = await this.service.post('actualizarValidarCantidadProducto', obj)
        this.service.comunicacionesService.hideLoader()
        if(this._snackBar.valError(result)) return []

    }

}