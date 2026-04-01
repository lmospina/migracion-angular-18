import { Component, OnInit, Inject, Input, Output, EventEmitter } from '@angular/core';
import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { I002Service } from '../../../../../../services/bodegas/I002/i002.service'
import { Router } from "@angular/router";
import Texto from '../../../../../../helpers_g/texto';
import Tabla from '../../../../../../helpers_g/tabla';
import { SnackBarService } from '../../../../../../services/snackBar/snack-bar.service';
import { TabChangeService } from 'src/app/helpers_g/tabsChange';
import  ComunicacionesService  from 'src/app/services/comunicaciones.service';
import { NgDialogAnimationService }  from '../../../../../../services/dialog.service';
import { differenceInDays, format } from 'date-fns';
import { DialogConfirmarComponent } from 'src/app/component_utilities/dialog-confirmar/dialog-confirmar.component';

@Component({
    selector: 'app-productos-ingresados',
    templateUrl: './lista-productos-ingresados.component.html',
    styleUrls: ['./lista-productos-ingresados.component.scss']
})

export class listaProductosIngresados implements OnInit {

    @Input() data: any;
    @Output() ejecutarEnPadre = new EventEmitter<void>();
    info: any
    tablaProductos: any = {cols: [], allColumns: [] }
    listaDetalleOrdenCompra: any
    validaProductoUpdate: any
    editing: any = {}
    loading: boolean = false
    fechaVencimiento: any
    cantidad_recibida: any
    entrar: any
    // deshabilitarFilasB: any

    constructor(
        private service: I002Service,
        private router: Router,
        public dialog: NgDialogAnimationService,
        public dialog2: MatDialog,
        private texto: Texto,
        public tabla: Tabla,
        private _snackBar: SnackBarService,
        private tabChangeService: TabChangeService,
        private ComunicacionesService: ComunicacionesService
    ) {}

    // -------------------------- Funcionalidad -------------------------- \\

    async ngOnInit(): Promise<void>  {
        this.listarDetalleOrdenCompra()
        this.inicializarTabla()
        this.tabla.resizeTable(200);
    }

    /**
     * Valida los productos que se encuentren x autorizar para deshabilitar el producto
     */
    async validacionProductoXAutorizar(){
        this.ComunicacionesService.data$.subscribe((data) => {
            this.info = data;
            if (this.info.length > 0) {
                let productosEncontrados = this.listaDetalleOrdenCompra.filter(producto => 
                    this.info.some(codigoBuscado => codigoBuscado.codigo_producto === producto.codigo_producto)
                )
                productosEncontrados.forEach(producto =>{
                    producto.validadetalle = 2
                })
            }
        });
    }

    updateValueProductos(event, cell, rowIndex, value){
        this.validaProductoUpdate = value;
        this.editing[rowIndex + '-' + cell] = false;
        this.listaDetalleOrdenCompra[rowIndex][cell] = event;
        this.listaDetalleOrdenCompra = [...this.listaDetalleOrdenCompra];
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
    
    async asignarCantidadRecibida(valor, rowIndex){
        console.log("vemaos si funciona >>>> ", valor.target.value );
        Object.assign(this.listaDetalleOrdenCompra[rowIndex], { cantidad_recibida: valor.target.value });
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

    validarValor(cantidadProducto: number, cantidad: number): boolean {
        if (cantidadProducto > 0 && cantidadProducto < cantidad) {
          return false;
        } else if (cantidadProducto === 0) {
          this.entrar = "La Cantidad debe ser menor a ";
        //   cantidadProducto = null;
          return true;
        } else {
          this.entrar = "La Cantidad debe ser mayor a 0 y menor que ";
        //   cantidadProducto = null;
          return true;
        }
    }

    deshabilitarFilas(){
        let validaDocTemp
        
        if (this.data.listaGetDocTempotal == undefined) {

            validaDocTemp = 0

            this.listaDetalleOrdenCompra.forEach(objeto => {
                objeto.validadetalle = validaDocTemp
            })
            
        }else if(this.data.listaGetDocTempotal != undefined){

            if (this.listaDetalleOrdenCompra.length > 0) {
                
                this.listaDetalleOrdenCompra.forEach(objeto => {
                    objeto.validadetalle = validaDocTemp
                })

                if (this.data.validaTabla) {
                    
                    const itemIdsADeshabilitar = this.data.validaTabla.map(objeto => objeto.item_id_compras);
            
            
                    this.listaDetalleOrdenCompra.forEach(objeto => {
                        if (itemIdsADeshabilitar.includes(objeto.item_id)) {
                          objeto.validadetalle = 2;
                        }
                    });                
                }
            }
        }
        
    }

    async limpiarDatos(){
        this.data.valueListaProveedores = undefined
        this.data.valueOrdenesCompra = undefined
        this.data.valueTipoIngreso = 1
        this.data.observacion = undefined
        this.listaDetalleOrdenCompra = undefined
        await this.listarDetalleOrdenCompra()
    }

    validarTmp(row)
    {
        // console.log("validarTmp == ",(row.tmp == true && row.item_id==row.item_id_compras));
        
        return (row.tmp == true && row.item_id==row.item_id_compras)?true:false;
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
        
        if (this.data.valueOrdenesCompra != undefined) {
            
            this.loading = true;
            const response = await this.service.listarDetalleOrdenCompra({ordenCompra: this.data.valueOrdenesCompra.numero_orden});
            if(this._snackBar.valError(response)) return [];
            this.listaDetalleOrdenCompra = response.payload

            
            if (this.listaDetalleOrdenCompra.length > 0) {
                    
                this.listaDetalleOrdenCompra.forEach(objeto => {
                    // objeto.validadetalle = 0
                    // this.ejecutarEnPadre.emit()
                    console.log("producto >>>  ", objeto);
                    console.log("validarTmp == ",(objeto.tmp == true && objeto.item_id==objeto.item_id_compras));


                })
                await this.deshabilitarFilas()
                await this.validacionProductoXAutorizar()
            }
    
            this.loading = false;
            this.inicializarTabla()
            this.tabla.resizeTable(200);
        }

    }

    async addItemDocTemporal(datos){

        console.log("addItemDocTemporal ------------------------ ", datos);        

        if (datos.fechaVencimiento !== null && datos.fechaVencimiento !== undefined) {
            const fecha_actual = format(new Date(), 'dd/MM/yyyy');
            const fecha_vencimiento = format(new Date(datos.fechaVencimiento), 'dd/MM/yyyy');

            const diasDiferencia = differenceInDays(
                new Date(fecha_vencimiento.split('/').reverse().join('-')),
                new Date(fecha_actual.split('/').reverse().join('-'))
                );
                
                if (parseInt(datos.cantidad_recibida) <= 0) {                    
                    this._snackBar.open('La cantidad debe ser mayor 0','e')
                    return;
                }

                if (parseInt(datos.cantidad_recibida) > parseInt(datos.cantidad_solicitada)) {
                    this._snackBar.open('La Cantidad Ingresada debe ser menor o igual a la Cantidad de la Orden','e')
                    return;
                }

                if (datos.lote_temp === null || datos.lote_temp === undefined) {
                    this._snackBar.open('Debe ingresar el lote','e')
                    return;
                }

                if (diasDiferencia < 0){
                    this._snackBar.open('Producto vencido','e')
                    return
                }

                if (parseInt(datos.cantidad_recibida) > parseInt(datos.cantidadpendiente)) {                    
                    this._snackBar.open('La cantidad de unidades ingresada es mayor a la cantidad de unidades pendientes. Cantidad Pendientes: '+datos.cantidadpendiente,'e')
                    return;
                }
                
                if (datos.valor > (datos.valor_unitario + 0.999) || diasDiferencia >= 0 && diasDiferencia <= this.data.listaGetDocTempotal.dias_venc || datos.valor < (datos.valor_unitario - 0.999)) {
                    let mensaje = "";
                    let validacionprecio = false;
                    let validacionfecha = false;

                    if(parseInt(datos.cantidad_recibida) !== parseInt(datos.cantidad_solicitada)){
                        datos.cantidad_solicitada=parseInt(datos.cantidad_recibida);
                    }
            
                    if (datos.valor > (datos.valor_unitario + 0.999)) {
                        mensaje = " - El Precio Unitario es Mayor al de la Orden de Compra";
                        this._snackBar.open('El Precio Unitario es Mayor al de la Orden de Compra','w')
                        validacionprecio = true;
                    }
                    if (datos.valor < (datos.valor_unitario - 0.999)) {
                        mensaje = " - El Precio Unitario es Menor al de la Orden de Compra";
                        this._snackBar.open('El Precio Unitario es Menor al de la Orden de Compra','w')
                        validacionprecio = true;
                    }
                    if (diasDiferencia >= 0 && diasDiferencia <= this.data.listaGetDocTempotal.dias_venc) {
                        mensaje += " - Producto Proximo a Vencer";
                        this._snackBar.open('Producto Proximo a Vencer','w')
                        validacionfecha = true;
                    }

                    datos.validacionfecha = validacionfecha;
                    datos.validacionprecio = validacionprecio;
                    datos.justificacionIngreso = mensaje;
                    datos.fecha_vencimiento_formato = fecha_vencimiento;
                    await this.solicitarAprobacion(datos)
                    return;
                }



                let total_costo_ped = datos.cantidad_recibida * (parseFloat(datos.valor) + ((parseFloat(datos.valor) * datos.porc_iva) / 100));
                let obj = {
                    ordenPedidoId: datos.numero_orden,
                    codProducto: datos.codigo_producto,
                    cantidadSolicitada: datos.cantidad_recibida,
                    valor: datos.valor,
                    iva: datos.porc_iva,
                    modificar: 0,
                    estadoDocumento: true,
                    itemId: datos.item_id,
                    nuevoLote: true,
                    docTmpId: this.data.listaGetDocTempotal.doc_tmp_id,
                    fechaVencimiento: datos.fechaVencimiento,
                    lote: datos.lote_temp,
                    total_costo: total_costo_ped,
                    totalCostoPed: '0',
                    valorUnitario: '0',
                    itemIdCompras: datos.item_id,
                    helpers: 'I002',
                    bodegaDestino: ''
                }
                console.log("obj >>>>>>>>>> ", obj);
                
                // if (true) {
                //     this._snackBar.open('error controlado!', 'w')     
                //     return;
                // }


                const response = await this.service.post('addItemDocTemporal', obj);
                if(this._snackBar.valError(response)) return [];

                if (!response.error) {
                    this._snackBar.open('Se agrega producto', 's')     
                    Object.assign(this.data, { productoIngresado: obj });    
                    this.ejecutarEnPadre.emit()
                }

        }else{
            this._snackBar.open('La fecha de vencimiento es obligatoria','e')
            return
        }
        
    }

    async solicitarAprobacion(datos){
        let mensaje = ''
        
        if (datos.validacionfecha) {
            mensaje = 'El Producto esta Proximo a Vencer '+datos.fechaVencimiento+'\nDesea solicitar Autorizacion?'
        }else if(datos.validacionprecio){
            mensaje = datos.justificacionIngreso+'\nEl precio Unitario $'+datos.valor+', Orden de compra: $'+datos.valor_unitario+ '\nDesea solicitar Autorizacion?'
        }else if (datos.validacionfecha && datos.validacionprecio){
            mensaje = datos.justificacionIngreso+'\nEl Producto esta Proximo a Vencer '+datos.fechaVencimiento+'\nEl precio Unitario $'+datos.valor+', Orden de compra: $'+datos.valor_unitario+ '\nDesea solicitar Autorizacion?'
        }

        const dialogRef = this.dialog.open(DialogConfirmarComponent, {
            data: {title: 'Mensaje del Sistema', mensaje: mensaje},
        });

        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                await this.guardarProducto(datos)
                // await this.listarDetalleOrdenCompra()
                this.ejecutarEnPadre.emit()
            }
        })
    }

    async guardarProducto(producto){

        producto.validadetalle = 2

        let fechaActual: Date = new Date();
        let fecha_actual = format(fechaActual, 'yyyy-MM-dd')
        var valor = parseFloat(producto.valor);
        var porcentaje = ((valor * producto.porc_iva) / 100);
        var valorMasPorcentaje = valor + porcentaje;
        var total_costo = valorMasPorcentaje * producto.cantidad_solicitada;
        const porc_iva = producto.porc_iva;
        const porc_iva_float = parseFloat(porc_iva.replace(",", ".")); 

        let obj = {
            codProducto: producto.codigo_producto,
            cantidad: producto.cantidad_solicitada,
            lote: producto.lote_temp,
            fechaVencimiento: producto.fechaVencimiento,
            docTmpId: this.data.listaGetDocTempotal.doc_tmp_id,
            porcentajeGravamen: porc_iva_float,
            fechaIngreso: fecha_actual,
            justificacionIngreso: producto.justificacionIngreso,
            ordenPedidoId: this.data.listaGetDocTempotal.orden_pedido_id,
            totalCosto: total_costo,
            itemId: producto.item_id,
            valorUnitarioCompra: producto.valor_unitario,
            valorUnitarioFactura: producto.valor,
        }

        const response = await this.service.post('insertItemFOC', obj);
        if(this._snackBar.valError(response)) return [];
        if (!response.error) {
            if (response.payload === '1') {                
                this._snackBar.open('Temporal FOC guardado correctamente', 's')
            }else if (response.payload === '2') {
                this._snackBar.open('El producto '+obj.codProducto+' no se encuentra en bodegas_existencias', 'e')
            }
        }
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