import { Component, OnInit, Inject, Input } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { I002Service } from '../../../../../../services/bodegas/I002/i002.service'
import { Router } from "@angular/router";
import Texto from '../../../../../../helpers_g/texto';
import Tabla from '../../../../../../helpers_g/tabla';
import { SnackBarService } from '../../../../../../services/snackBar/snack-bar.service';
import { TabChangeService } from 'src/app/helpers_g/tabsChange';
import { NgDialogAnimationService }  from '../../../../../../services/dialog.service';

@Component({
    selector: 'app-productos-ingresados',
    templateUrl: './lista-productos-ingresados.component.html',
    styleUrls: ['./lista-productos-ingresados.component.scss']
})

export class listaProductosIngresados implements OnInit {

    @Input() data: any;
    tablaProductos: any = {cols: [], allColumns: [] }
    listaDetalleOrdenCompra: any
    validaProductoUpdate: any
    editing: any = {}
    loading: boolean = false;
    fechaVencimiento: any

    constructor(
        private service: I002Service,
        private router: Router,
        public dialog: NgDialogAnimationService,
        public dialog2: MatDialog,
        private texto: Texto,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
        private tabChangeService: TabChangeService,
    ) {}

    // -------------------------- Funcionalidad -------------------------- \\

    async ngOnInit(): Promise<void>  {
        console.log("listaProductosIngresados ----------------------- ", this.data);

        // this.listarDetalleOrdenCompra()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    updateValueProductos(event, cell, rowIndex, value){
        this.validaProductoUpdate = value;
        this.editing[rowIndex + '-' + cell] = false;
        this.listaDetalleOrdenCompra[rowIndex][cell] = event;
        this.listaDetalleOrdenCompra = [...this.listaDetalleOrdenCompra];
        // console.log('UPDATED! ---------------- ', this.listaDetalleOrdenCompra[rowIndex]);
    }

    onKeyPressAll(event: KeyboardEvent) {
        const inputChar = String.fromCharCode(event.keyCode);
        const pattern = /^[0-9]*$/;
    
        if (!pattern.test(inputChar)) {
          event.preventDefault();
        }
    }

    async asignarFecha(rowIndex){
        Object.assign(this.listaDetalleOrdenCompra[rowIndex], { fechaVencimiento: this.fechaVencimiento });
    }

    async asignar(campo:string, $event){
        this[campo] = $event;
    }

    validaTitulo(){
        if (!this.data.listaGetDocTempotal) {
            return ''
        }else{
            return 'Click para editar'
        }
    }

    addNuevoLote(obj){
        const dialogRef = this.dialog.open(addNuevoLote, {data: obj,maxWidth: '41vw',maxHeight: '45vh',height: '100%',width: '100%', animation: { to: 'top' }});
        
        dialogRef.afterClosed().subscribe(async result => {
            this.listarDetalleOrdenCompra()
        })

    }

    ngOnDestroy() {}

    // -------------------------- Tabla -------------------------- \\

    inicializarTabla() {
        let columns:any = [
            {name: 'Codigo', prop: 'codigo_producto', width: 10},
            {name: 'Descripcion', prop: 'descripcion_producto', width: 400},
            {name: 'Cantidad', prop: 'cantidad_solicitada', width: 20},
            {name: 'Cant. Recibida', prop: 'cantidad_recibida', width: 30},
            {name: 'Lote', prop: 'lote_temp', width: 10},
            {name: 'Fecha Vencimiento', prop: 'fecha_vencimiento_temp', width: 30},
            {name: 'Valor Unitario', prop: 'valor', width: 30},
            {name: 'Opcion', width: 10}
        ];
        this.tablaProductos.cols = columns;
        this.tablaProductos.allColumns = columns;
    }

    // -------------------------- Servicios -------------------------- \\

    async listarDetalleOrdenCompra(){
        this.loading = true;
        const response = await this.service.listarDetalleOrdenCompra({ordenCompra: this.data.valueOrdenesCompra.numero_orden});
        // const response = await this.service.listarDetalleOrdenCompra({ordenCompra: 234266});
        if(this._snackBar.valError(response)) return [];
        this.listaDetalleOrdenCompra = response.payload
        this.loading = false;
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    async insertarDetalleOrdenCompra(datos){
        let obj = {
            numeroOrden: datos.numero_orden,
            codProducto: datos.codigo_producto,
            cantidadSolicitada: 10,
            valor: datos.valor,
            iva: datos.porc_iva,
            modificar: 0,
            estadoDocumento: true,
            itemId: datos.item_id,
            nuevoLote: true,
            docTmpId: this.data.listaGetDocTempotal.doc_tmp_id
        }
        
        // const response = await this.service.insertarDetalleOrdenCompra(obj)
        // if(this._snackBar.valError(response)) return [];
        
    //     let parametros ={
    //   usuarioId: args.movimientos_bodegas.usuario_id,
    //   docTmpId: args.movimientos_bodegas.doc_tmp_id,
    //   codProucto: args.movimientos_bodegas.codigo_producto,
    //   cantidad :args.movimientos_bodegas.cantidad,
    //   porcentajeGravamen:args.movimientos_bodegas.porcentaje_gravamen,
    //   totalCosto:args.movimientos_bodegas.total_costo,
    //   fechaVencimiento:args.movimientos_bodegas.fecha_vencimiento,
    //   lote:args.movimientos_bodegas.lote,
    //   localProd:args.movimientos_bodegas.localizacion,
    //   totalCostoPed:args.movimientos_bodegas.total_costo_ped,
    //   valorUnitario:args.movimientos_bodegas.valor_unitario,
    //   itemIdCompras:args.movimientos_bodegas.item_id_compras,
    // };

        console.log("que llega aqui ---------------------- ", this.data);

        console.log("que llega aqui 2---------------------- ", datos);
        
        this._snackBar.open('Se agrega producto', 's')
    }

    async addItemDocTemporal(){

    }
}

@Component({
    selector: 'app-add-nuevo-lote',
    templateUrl: './add-nuevo-lote.html',
    styleUrls: ['./lista-productos-ingresados.component.scss']
})

export class addNuevoLote implements OnInit {

    cantidadProducto: number = null
    esValorValido: boolean;
    valorMaximo: number
    entrar:any

    constructor(public dialogRef: MatDialogRef<listaProductosIngresados>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        private service: I002Service,
        private _snackBar: SnackBarService,
        public dialog: MatDialog,){}

    async ngOnInit(): Promise<void>  {
        console.log("addNuevoLote ---------------------- ", this.data);
        this.valorMaximo = this.data.cantidad_solicitada
        
    }

    onKeyPressAll(event: KeyboardEvent) {
        const inputChar = String.fromCharCode(event.keyCode);
        const pattern = /^[0-9]*$/;    
        if (!pattern.test(inputChar)) {
          event.preventDefault();
        }
    }

    validarValor(cantidad: number): boolean {
        if (this.cantidadProducto > 0 && this.cantidadProducto < cantidad) {
          return false;
        } else if (this.cantidadProducto === 0) {
          this.entrar = "La Cantidad debe ser menor a ";
          this.cantidadProducto = null;
          return true;
        } else {
          this.entrar = "La Cantidad debe ser mayor a 0 y menor que ";
          this.cantidadProducto = null;
          return true;
        }
      }

    async insertarDetalleOrdenCompra(){
        let obj = {
            numeroOrden: this.data.numero_orden,
            codProducto: this.data.codigo_producto,
            cantidadSolicitada: this.cantidadProducto,
            valor: this.data.valor,
            iva: this.data.porc_iva,
            modificar: 0,
            estadoDocumento: true,
            itemId: this.data.item_id,
            nuevoLote: true,
        }
        
        const response = await this.service.insertarDetalleOrdenCompra(obj)
        if(this._snackBar.valError(response)) return [];
        if (!response.error) {
            this._snackBar.open('Se inserta producto para nuevo lote', 's')     
            this.dialog.closeAll();     
        }
    }

}