import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import { SeparacionProductosService } from '../../../../../services/pedidos/separacion-productos/separacion-productos.service';
import Tabla from '../../../../../helpers_g/tabla';
import  { NgDialogAnimationService }  from '../../../../../services/dialog.service';
import { DialogConfirmarComponent } from '../../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
// import { ColumnMode } from '@swimlane/ngx-datatable';

@Component({
  selector: 'app-selcccionar-lote',
  templateUrl: './selcccionar-lote.component.html',
  styleUrls: ['./selcccionar-lote.component.scss']
})
export class SelcccionarLoteComponent implements OnInit {

    columnas:any = {...this.tabla.columnas};
    loading: boolean = false;
    // administrarColumnas = { width_tabla: "100%", display_menu: "none" };
    // scrollH: boolean = false;
    // ColumnMode = ColumnMode;
    constructor(
        public dialogRef: MatDialogRef<SelcccionarLoteComponent>,
            @Inject(MAT_DIALOG_DATA) public pedido: any,
        private service: SeparacionProductosService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public dialog: NgDialogAnimationService,
    ) {
        console.log('data :::::::::::::::::::::::::::::', pedido.producto);
        console.log('data :::::::::::::::::::::::::::::', pedido.disponibilidad);
        console.log('data :::::::::::::::::::::::::::::', pedido.temporal);
        console.log('modulos :::::::::::::::::::::::::::::', this.service.modulo);
        this.traerDocumentoTemporal();
        this.inicializarTabla();
        this.tabla.resizeTable(200);
    }


    ngOnInit(): void {

    }


    inicializarTabla() {
        let width = 90;
        let columnas:any = [
            {name: ' ', width: 100},
            {name: 'Lote', prop: 'lote', width: 100},
            {name: 'F. Vencimiento', prop: 'fecha_vencimiento', width: 200},
            {name: 'Existencia', prop: 'existencia_actual', width: 200},
            {name: 'Disponible', prop: 'disponible', width: 200},
            {name: 'Cantidad', width: 200},
            {name: 'Opciones', prop: '', width: 150},
        ];
        this.columnas.cols = columnas;
    }

    duplicarLote(idx, row){
        let lote = {...row};
        lote.separado = false;
        lote.cajas = 0;
        lote.cantidad = '';
        let _lotes = [...this.pedido.disponibilidad.existenciasProductos];
        _lotes.splice(idx + 1, 0, lote);
        this.pedido.disponibilidad.existenciasProductos = _lotes;
    }

    async confirmAnularSeparacion(row){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: 'Desea eliminar el producto?', mensaje: 'Esta seguro que desea eliminar el producto?'} });
        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                if(await this.anularSeparacion(row)){
                    row.cantidad = '';
                    await this.traerDocumentoTemporal();
                }
            } else
                row.separado = true;
        })
    }

    async anularSeparacion(row){
        let response = await this.service.post('eliminarProductoDocumentoTemporal', {itemId: row.item_id, documentoTemporalId: this.pedido.temporal.documento_temporal_id, codigoProducto: row.codigo_producto});
        if(this._snackBar.valError(response)) {
            row.separado = true;
            return false;
        }
        this.pedido.producto.cantidad_pendiente = parseInt(this.pedido.producto.cantidad_pendiente) + parseInt(row.cantidad)
        this._snackBar.open('Se ha eliminado correctamente el producto');
        return true;
    }


    async traerDocumentoTemporal(){
        this.loading = true;
        let response:any = await this.service.get(this.pedido.esCliente ? 'consultarDocumentoTemporalClientes' : 'consultarDocumentoTemporalFarmacias' , {numeroPedido: this.pedido.numero_pedido});
        this.loading = false;
        if(this._snackBar.valError(response)) return;
        if(response.payload){
            this.pedido.temporal = response.payload;
            if(this.pedido.temporal?.lista_productos?.length)
                this.pedido.disponibilidad.existenciasProductos = this.marcarSeparados(this.pedido.disponibilidad.existenciasProductos);
        }

    }

    marcarSeparados(lotes) {
        let productos = this.pedido.temporal?.lista_productos;

        if(productos?.length){
            // let _lotes = [...lotes];
            // let idx = 0;
            lotes = lotes.map(lote => {
                let _prod = productos.find(item => lote.codigo_producto == item.codigo_producto && lote.lote == item.lote && lote.fecha_vencimiento == item.fecha_vencimiento)
                // let _lote = lote.separado ? {...lote} : lote;
                if(_prod) {
                    lote.separado = true;
                    lote.item_id = _prod.item_id;
                    lote.cantidad = _prod.cantidad_ingresada;
                } else {
                    lote.separado = false;
                    lote.item_id = null;
                    lote.cantidad = '';
                }
                // idx++;
                return lote;
            })
        }
        return lotes;
    };

    async onGuardarCantidad(row){
        let cantidadIngresada = parseInt(row.cantidad) || 0;
        var parts = row.fecha_vencimiento.split("-");
        console.log('parts::::::::::::::::::::::::::', parts);
        console.log('his.pedido.producto.cantidad_pendiente', this.pedido.producto.cantidad_pendiente);
        console.log('his.pedido.producto.cantidad_solicitada', this.pedido.producto.cantidad_solicitada);
        console.log('row.disponible', row.disponible);
        console.log('row.existencia_actual', this.pedido.producto.existencia_actual);
        const fechaAct = new Date();
        const fechaVen = new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
        if (fechaVen < fechaAct)
            this._snackBar.open('Este lote esta vencido, no puede ser dispensado.', 'e');
        else if(cantidadIngresada === 0)
            this._snackBar.open('La cantidad ingresada no puede ser 0', 'e');
        else if(row.cantidad > parseInt(this.pedido.producto.cantidad_solicitada))
            this._snackBar.open('La cantidad ingresada, debe ser menor o igual a la cantidad solicitada!!.', 'e');
        else if(row.cantidad > parseInt(this.pedido.producto.cantidad_pendiente))
            this._snackBar.open('La cantidad ingresada, NO PUEDE SER MAYOR A la cantidad PENDIENTE!!.', 'e');
        else if(cantidadIngresada > parseInt(row.disponible))
            this._snackBar.open('La cantidad ingresada, NO PUEDE SER MAYOR A la Disponibilidad en BODEGA!!', 'e');
        else if(cantidadIngresada > parseInt(row.existencia_actual))
            this._snackBar.open('La cantidad ingresada, NO PUEDE SER MAYOR A la cantidad PENDIENTE!!.', 'e');
        else {
            if(!this.pedido.temporal?.documento_temporal_id){
                let temporalId = await this.agregarEncabezado();
                if(temporalId)
                    this.pedido.temporal = { documento_temporal_id: temporalId };
            }

            if(this.pedido.temporal?.documento_temporal_id){
                if(await this.agregarItemADocumento(row)){
                    this.pedido.producto.cantidad_pendiente = parseInt(this.pedido.producto.cantidad_pendiente) - cantidadIngresada;
                    await this.consultarDisponibilidadProducto();
                    await this.traerDocumentoTemporal();
                }
            } else
                this._snackBar.open('No se pudo agregar el producto ya que no dispone de un temporal', 'e');
        }
    }


    async consultarDisponibilidadProducto(){
        let disponibilidad = await this.service.get('consultarDisponibilidadProducto', {numeroPedido: this.pedido.numero_pedido ,codigoProducto: this.pedido.producto.codigo_producto , identificador: this.pedido.esCliente ? 'CL' : 'FM'})
        if(this._snackBar.valError(disponibilidad)) return {};
        if(disponibilidad?.payload){
            this.pedido.disponibilidad = disponibilidad?.payload;
        }
    }

    async agregarItemADocumento(row){
        let response = await this.service.post('detalleDocumentoTemporalConValidacionCantidadIngresada', {
            docTmpId: this.pedido.temporal.documento_temporal_id,
            usuarioSeparador: this.service.modulo.login_id,
            codigoProducto: row.codigo_producto,
            lote: row.lote,
            fechaVencimiento: row.fb,
            cantidadIngresada: row.cantidad,
            valorUnitario: this.pedido.producto.valor_unitario,
            iva: this.pedido.producto.porcentaje_iva,
            totalCosto:  this.pedido.producto.valor_unitario * row.cantidad,
            totalCostoPedido: this.pedido.producto.valor_unitario,
            cantidadSolicitada: this.pedido.producto.cantidad_solicitada,
            validar: true
        });
        if(this._snackBar.valError(response)) return false;
        this._snackBar.open('Se ha agregado el producto correctamente')
        console.log('response.payload?.docTmpId :::::::::::::::::::::::::::::::', response.payload?.itemId);
        return response.payload?.itemId;
    }

    async agregarEncabezado(){
        var obj: any = {
            numeroPedido : this.pedido.numero_pedido,
            observacion : `Pedido ${this.pedido.esCliente ? 'Cliente' : 'Farmacia'} #${this.pedido.numero_pedido}`
        };
        if(this.pedido.esCliente){
            obj.terceroId = this.pedido.identificacion_cliente;
            obj.tipoTerceroId = this.pedido.tipo_id_cliente;
        } else {
            obj.farmaciaId = this.pedido.farmacia_id;
        }
        let response = await this.service.post(this.pedido.esCliente ? 'documentoTemporalClientes' : 'documentoTemporalFarmacias', obj);
        if(this._snackBar.valError(response)) return false;
        this._snackBar.open('Se ha creado el temporal correctamente')
        return response.payload?.docTmpId;
    }








}
