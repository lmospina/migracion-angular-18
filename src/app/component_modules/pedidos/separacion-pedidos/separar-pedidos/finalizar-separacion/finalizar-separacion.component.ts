import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import Tabla from '../../../../../helpers_g/tabla';
import  { NgDialogAnimationService }  from '../../../../../services/dialog.service';
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import { SeparacionProductosService } from '../../../../../services/pedidos/separacion-productos/separacion-productos.service';
import { DialogConfirmarComponent } from '../../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
import { Router } from "@angular/router";

@Component({
  selector: 'app-finalizar-separacion',
  templateUrl: './finalizar-separacion.component.html',
  styleUrls: ['./finalizar-separacion.component.scss']
})
export class FinalizarSeparacionComponent implements OnInit {

    columnas:any = {...this.tabla.columnas};
    loading: boolean = false;

    constructor(
        public dialogRef: MatDialogRef<FinalizarSeparacionComponent>,
        @Inject(MAT_DIALOG_DATA) public pedido: any,
        private service: SeparacionProductosService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        private router: Router,
        public dialog: NgDialogAnimationService,
    ) { }

    ngOnInit(): void {
        console.log('pedido ::::::::::::::::::::::::::::::', this.pedido);
        this.inicializarTabla();
        this.tabla.resizeTable(200);
    }


    inicializarTabla() {

        // [
        //     {
        //       "item_id": 7019563,
        //       "doc_tmp_id": 134458,
        //       "empresa_id": "EC",
        //       "centro_utilidad_id": "EC",
        //       "bodega_id": "EC",
        //       "codigo_producto": "11027A1480002",
        //       "descripcion_producto": "DERMAZINC 60GR CREMA  60GR CREMA | POTE X 1. IFXDOWN",
        //       "cantidad_ingresada": 1,
        //       "porcentaje_gravamen": "19.00",
        //       "total_costo": 6071.81,
        //       "fecha_vencimiento": "30-06-2025",
        //       "lote": "CDC2306090",
        //       "local_prod": "",
        //       "observacion_cambio": null,
        //       "valor_unitario": 6071.81,
        //       "total_costo_pedido": 6071.81,
        //       "sw_ingresonc": null,
        //       "item_id_compras": null,
        //       "prefijo_temp": null,
        //       "lote_devuelto": null,
        //       "cantidad_sistema": "0.0000",
        //       "auditado": "0",
        //       "codigo_barras": "0",
        //       "numero_caja": null,
        //       "porcentaje_gravament": "19.000",
        //       "usuario_id": 1350,
        //       "cantidad_pendiente": null
        //     }
        //   ]

        let width = 90;
        let columnas:any = [
            {name: 'Producto', prop: 'descripcion_producto', width: 300},
            {name: 'Lote', prop: 'lote', width: 200},
            {name: 'F Vencimiento', prop: 'fecha_vencimiento', width: 200},
            {name: 'Solicitado', prop: 'cantidad_solicitada', width: 200},
            {name: 'Ingresado', prop: 'cantidad_ingresada', width: 200},
            {name: 'Pendiente', prop: 'cantidad_pendiente', width: 200},
            {name: 'Opciones', prop: '', width: 150},
        ];
        this.columnas.cols = columnas;
    }


    async confirmAnularSeparacion(row, idx){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: 'Desea eliminar el producto?', mensaje: 'Esta seguro que desea eliminar el producto?'} });
        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                if(await this.anularSeparacion(row)) this.pedido.temporal.lista_productos.splice(idx, 1)
            }
        })
    }

    async anularSeparacion(row){
        let response = await this.service.post('eliminarProductoDocumentoTemporal', {itemId: row.item_id, documentoTemporalId: this.pedido.temporal.documento_temporal_id, codigoProducto: row.codigo_producto});
        if(this._snackBar.valError(response)) return false;
        this._snackBar.open('Se ha eliminado correctamente el producto');
        return true;
    }


    async onEliminarTemporal(){
        const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: 'Desea eliminar el temporal?', mensaje: 'Esta seguro que desea eliminar el temporal?'} });
        dialogRef.afterClosed().subscribe(async result => {
            if(result === true){
                if(await this.eliminarTemporal()){
                    this.dialogRef.close(false);
                    this.router.navigateByUrl(`/pedidos/SeparacionPedidos`);
                }
            }

        })
    }

    async eliminarTemporal(){
        let response = await this.service.post(this.pedido.esCliente ? 'eliminarDocumentoTemporalClientes' : 'eliminarDocumentoTemporalFarmacias', { numeroPedido: this.pedido.numero_pedido });
        if(this._snackBar.valError(response)) return false;
        this._snackBar.open('Se ha eliminado correctamente el producto');
        return true;
    }

    async onGenerarDocumento(auditar = false){
        console.log('this.pedido ::::::::::', this.pedido);
        let productos = this.validarProductos();
        if(productos.length)
            this._snackBar.open(productos.length > 5 ? `Por favor validar ya que hay productos con pendientes y sin justificación` : `Los siguientes codigos tienen pedientes y no tienen justificaion: ${productos.join(', ')}`, `w`)
        else{
            if(auditar === true){
                console.log('this.pedido.tipo ::::::::::::', this.pedido.esCliente, this.service.emp);
                this.pedido.documento_temporal_id = this.pedido.temporal.documento_temporal_id;
                let response = await this.service.get('consultarDocumentosUsuario',{tipoDocumento: 'E008'});
                if(this._snackBar.valError(response)) return;
                if(!response.payload.length) { this._snackBar.open('No tiene documentos de despacho asignados.', 'w'); return;};
                if(!this.service.emp.usuario_id) { this._snackBar.open('Error al obtener el usuario.', 'w'); return;};
                this.pedido.usuario_id = this.service.emp.usuario_id;

                if(this.service.emp.empresa_id){
                    let documento = this.service.global.obtenerDocumentosDespacho(response.payload, this.service.emp, this.pedido.identificacion_cliente, this.pedido.esCliente ? 1 : 2, {empresaId: this.pedido.empresa_id});
                    if(documento){
                        console.log('epaaaaaaaa', documento);
                        const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: 'Desea generar la separacion y auditoria de los productos?', mensaje: `Esta seguro que desea generar la separacion y auditoria de los productos, con el prefijo ${documento.prefijo}?`} });
                        dialogRef.afterClosed().subscribe(async result => {
                            if(result === true){
                                if(await this.generarDocumento(documento.bodegas_doc_id)){
                                    this.dialogRef.close(false);
                                    this.router.navigateByUrl(this.pedido.esCliente ? `/pedidos/AuditoriaPedidosClientes` : `/pedidos/AuditoriaPedidosFarmacias`, { state: {pedido: this.pedido} });
                                }
                            }
                        })
                    } else this._snackBar.open('Error al obtener el documento de despacho', 'e')
                } else this._snackBar.open('Error al obtener la empresa', 'e')
            } else {
                const dialogRef = this.dialog.open(DialogConfirmarComponent, { data: {title: 'Desea generar la separacion de los productos?', mensaje: 'Esta seguro que desea generar la separacion de los productos?'} });
                dialogRef.afterClosed().subscribe(async result => {
                    if(result === true){
                        if(await this.generarDocumento()){
                            this.dialogRef.close(false);
                            this.router.navigateByUrl(`/pedidos/SeparacionPedidos`);
                        }
                    }
                })
            }

        }
    }



    validarProductos(){
        var _productosInvalidos = [];
        this.pedido.lista_productos.forEach(item => {
            if(parseInt(item.cantidad_pendiente) > 0 && !item.justificacion)
                _productosInvalidos.push(item.codigo_producto);
        });
        return _productosInvalidos;
    }

    async generarDocumento(bodegasDocId = null){
        let response = await this.service.post(this.pedido.esCliente ? 'finalizarDocumentoTemporalClientes' : 'finalizarDocumentoTemporalFarmacias', { numeroPedido: this.pedido.numero_pedido, docTmpId: this.pedido.temporal.documento_temporal_id, auditar: bodegasDocId ? true : false , bodegasDocId });
        if(this._snackBar.valError(response)) return false;
        this._snackBar.open('Se ha finalizado correctamente el temporal');
        return true;
    }

}
