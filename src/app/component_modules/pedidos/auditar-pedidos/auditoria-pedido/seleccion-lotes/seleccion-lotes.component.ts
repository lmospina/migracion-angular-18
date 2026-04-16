import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import Tabla from '../../../../../helpers_g/tabla';
import  { NgDialogAnimationService }  from '../../../../../services/dialog.service';
import { SnackBarService } from '../../../../../services/snackBar/snack-bar.service';
import { AuditarPedidosService } from '../../../../../services/pedidos/auditar-pedidos/auditar-pedidos.service';
import { DialogConfirmarComponent } from '../../../../../component_utilities/dialog-confirmar/dialog-confirmar.component';

@Component({
  selector: 'app-seleccion-lotes',
  templateUrl: './seleccion-lotes.component.html',
  styleUrls: ['./seleccion-lotes.component.scss']
})
export class SeleccionLotesComponent implements OnInit {

    columnas:any = {...this.tabla.columnas};
    loading: boolean = false;
    productos:Array<any> = [];
    opened_: boolean;
    numero: number = 1;
    tipo_contenedor: any = [];
    tiposContenedores = [
            { id: '0', descripcion: 'Caja' },
            { id: '1', descripcion: 'Nevera' },
            { id: '2', descripcion: 'Bolsa' },
    ]

    constructor(
        public dialogRef: MatDialogRef<SeleccionLotesComponent>,
        @Inject(MAT_DIALOG_DATA) public pedido: any,
        private service: AuditarPedidosService,
        private _snackBar: SnackBarService,
        public tabla: Tabla,
        public dialog: NgDialogAnimationService,
    ) {
        pedido.observacionAuditor = '';

     }


    async ngOnInit(): Promise<void> {
        this.pedido.observacionAuditor = this.pedido.producto.justificaciones?.[0]?.['observacion_justificacion_separador'];

        this.subscribeOpenedMenu()
        this.inicializarTabla()
        this.tabla.resizeTable(600);
        console.log('modulos :::::::', this.service.modulo);
        await this.consultarDisponibilidadProducto();
        // await this.inicializarTabla();
        // await this.tabla.resizeTable(600);
    }

    inicializarTabla() {
        let columnas:any = [
            {name: 'Lote', prop: 'lote', width: 100},
            {name: 'F. Vencimiento', prop: 'fecha_vencimiento', width: 100},
            {name: 'Existencia', prop: 'existencia_actual', width: 100},
            {name: 'Disponible', prop: 'disponible', width: 100},
            {name: 'Cantidad', width: 100},
            {name: 'Caja / Nevera', prop: 'numero_caja', width: 100},
            {name: 'seleccionar Lote', prop:'dft_action', width: 100},
            {name: 'Opciones', width: 200},
        ];
        this.columnas.cols = columnas;
    }

    subscribeOpenedMenu(){
        this.service.comunicacionesService.opened_.subscribe(opened_ => {
          this.opened_ = opened_;
          this.tabla.resizeTable(600);
        })
    }

    /**
      * +Descripcion: obtiene el listado de pedidos mediante el llamado al api
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
     async buscarItemsTemporal() {
        const listado = await this.service.post('buscarItemsTemporal', { docTempId: this.pedido.temporal.documento_temporal_id, terminoBusqueda: this.pedido.producto.codigo_producto, filtro: {codigoProducto: true, noAuditados: true}, usuarioSeparador: this.pedido.temporal.usuario_id});
        if(this._snackBar.valError(listado)) return;
        this.productos = listado.payload;
        this.pedido.disponibilidad.existenciasProductos = this.marcarSeparados(this.pedido.disponibilidad?.existenciasProductos);
        this.inicializarTabla();

    }

    async consultarDisponibilidadProducto(){
        this.service.comunicacionesService.showLoader();
        let disponibilidad = await this.service.get('consultarDisponibilidadProducto', {numeroPedido: this.pedido.numero_pedido ,codigoProducto: this.pedido.producto.codigo_producto , identificador: this.pedido.esCliente ? 'CL' : 'FM'})
        this.service.comunicacionesService.hideLoader();
        if(this._snackBar.valError(disponibilidad)) return {};
        if(disponibilidad?.payload){
            this.pedido.disponibilidad = disponibilidad?.payload;
            await this.buscarItemsTemporal();
        }
        console.log('pedido.disponibilidad?.disponibilidad_bodega ::::::::::::::::::::', this.pedido.disponibilidad?.disponibilidad_bodega);
    }

    marcarSeparados(lotes) {
        let misExistencias = [];
        console.log('lotes ::::::::::', lotes)
        console.log('this.productos ::::::::::', this.productos)
        var numer_item:0;
        misExistencias = JSON.parse(JSON.stringify(this.productos)).map(item => {
            console.log('entro ::', item);
            return {
                x: true,
                nowwww: new Date().toISOString(),
                fb: item.fb,
                empresa_id: item.empresa_id,
                centro_utilidad: item.centro_utilidad,
                bodega_id: item.bodega_id,
                codigo_producto: item.codigo_producto,
                descripcion_producto: item.descripcion_producto,
                lote: item.lote,
                fecha_vencimiento: item.fecha_vencimiento,
                existencia_actual: item.cantidad_ingresada,
                estado: "1",
                disponible: item.cantidad_ingresada,
                cantidad_nueva: 0,
                cantidad_restar: 0,
                seleccionado: true,
                item_id: item.item_id,
                cantidad: item.cantidad_ingresada,
                creados:true,
                numero_caja: item.numero_caja,
                lote_seleccionado:false,
            };
        })

        lotes.forEach(lote => {
            let encontrado = null;
            misExistencias.forEach(item => {
                if(lote.codigo_producto == item.codigo_producto && lote.lote == item.lote && lote.fecha_vencimiento == item.fecha_vencimiento){
                    encontrado = item;
                    encontrado.disponible = lote.disponible;
                    encontrado.existencia_actual = lote.existencia_actual;
                    encontrado.cantidad_nueva = lote.cantidad_nueva;
                    encontrado.cantidad_restar = lote.cantidad_restar;
                    encontrado.estado = lote.estado;
                }
            })
            console.log('encontrado ::::::::::', !encontrado ,encontrado)
            if(!encontrado){
                lote.seleccionado = false;
                lote.item_id = null;
                lote.cantidad = 0;
                misExistencias.push(lote);
            }
        })

        // if(this.productos.length && this.productos.length > contador){
        //     this.productos.forEach(item => {
        //         let encontrado = lotes.find(lote => lote.codigo_producto == item.codigo_producto && lote.lote == item.lote && lote.fecha_vencimiento == item.fecha_vencimiento)
        //         if(!encontrado){

        //         }
        //     })
        // }

        console.log('lotes :::::::::::::::::::::::::::::::::::::', misExistencias);
        return misExistencias;
    }


    async anularSeparacion(row){
        console.log('row :::::::::::::::::::::::', row);
        let response = await this.service.post('eliminarProductoDocumentoTemporal', {itemId: row.item_id, documentoTemporalId: this.pedido.temporal.documento_temporal_id, codigoProducto: row.codigo_producto});
        if(this._snackBar.valError(response)) return false;
        this._snackBar.open('Se ha eliminado correctamente el producto');
        this.pedido.producto.cantidad_separada = parseInt(this.pedido.producto.cantidad_separada) - parseInt(row.cantidad);
        this.pedido.producto.cantidad_pendiente = parseInt(this.pedido.producto.cantidad_pendiente) + parseInt(row.cantidad);
        await this.consultarDisponibilidadProducto();
    }

    async agregarItemADocumento(row){
        console.log('row ::::::::::::::::::::::::', this.pedido.producto.porcentaje_gravamen, this.pedido.producto);
        if(this.pedido.producto.cantidad_pendiente >= parseInt(row.cantidad)){
            let response = await this.service.post('detalleDocumentoTemporalConValidacionCantidadIngresada', {
                docTmpId: this.pedido.temporal.documento_temporal_id,
                usuarioSeparador: this.pedido.temporal.usuario_id,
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
            this.pedido.producto.cantidad_separada = parseInt(this.pedido.producto.cantidad_separada) + parseInt(row.cantidad);
            this.pedido.producto.cantidad_pendiente = parseInt(this.pedido.producto.cantidad_pendiente) - parseInt(row.cantidad);
            await this.consultarDisponibilidadProducto();
            return response.payload?.itemId;
        } else this._snackBar.open('La cantidad ingresada no puede ser mayor a la pendiente', 'w');
    }

    async auditarPedido(){
        let _prod = this.pedido.producto;
        const sin_caja = this.pedido.disponibilidad.existenciasProductos.filter(producto => producto.seleccionado && ( !('numero_caja' in producto) || producto.numero_caja <= 0) );

        if (sin_caja.length>0) {
            this._snackBar.open('Hay lotes seleccionados sin caja', 'w');
            return;
        }

        if((_prod.cantidad_pendiente > 0 || _prod.cantidad_separada === 0) && !this.pedido.justificacion)
            this._snackBar.open('Hay unidades pendiente por favor seleccionelas o justifique la razon', 'w');
        if(!this.esCantidadIngresadaValida()) return;
        else {
            this.service.comunicacionesService.showLoader();
            let auditar = await this.service.post( this.pedido.esCliente ? 'auditarProductoDocumentoTemporalClientes' : 'auditarProductoDocumentoTemporalFarmacias', {
                docTmpId: this.pedido.temporal.documento_temporal_id,
                usuarioSeparador: this.pedido.temporal.usuario_id,
                numeroPedido: this.pedido.temporal.numero_pedido,
                justificacion: {justificacionAuditor: this.pedido.justificacion?.descripcion, observacionAuditor: this.pedido.observacionAuditor},
                codigoProducto: this.pedido.producto.codigo_producto,
                auditado: true,
                numero_caja: this.numero
            })
            this.service.comunicacionesService.hideLoader();
            if(this._snackBar.valError(auditar)) return false;
            this._snackBar.open('Se ha aduditado correctamente');
            this.dialogRef.close();
        }
    }

    esCantidadIngresadaValida():boolean{
        let _prod = this.pedido.producto;
        _prod.cantidad_separada = parseInt(_prod.cantidad_separada);
        if(_prod.cantidad_separada > _prod.cantidad_solicitada)
            this._snackBar.open('La cantidad ingresada, debe ser menor o igual a la cantidad solicitada!!.', 'w')
        else if(_prod.cantidad_separada > _prod.disponibilidad_bodega)
            this._snackBar.open('La cantidad ingresada, NO PUEDE SER MAYOR A la Disponibilidad en BODEGA!!', 'w')
        else
            return true
        return false;
    }

    duplicarLote(idx, row){
        let lote = {...row};
        lote.seleccionado = false;
        lote.numero_caja = 0;
        lote.replica = true;
        lote.item_id = null;
        lote.cantidad = '';
        lote.lote_seleccionado = '';
        let _lotes = [...this.pedido.disponibilidad.existenciasProductos];
        _lotes.splice(idx + 1, 0, lote);
        this.pedido.disponibilidad.existenciasProductos = _lotes;
    }

    /**
      * +Descripcion: asgina un valor a una variable de la clase, (usualmente se usa en onchange para campos difrerentes a inputs)
      * @param {campo} string : nombre de la variable a la cual se le va a asignar el valor
      * @param {event} event : el evento para poder obtener el valor
      * @param {padre} string : en caso de que le variable este dentro de un objecto en este cmapo se envia el nombre del objeto
      * @returns {void}
    */
     asignar(campo:string, $event, padre = undefined){
        if(padre) this[padre][campo] = $event;
        else this[campo] = $event;
    }

    async insertarNumeroContenedor() {

        let validarCajaProducto = await this.service.get('validarCajaProducto', {
            documento_temporal_id: this.pedido.temporal.documento_temporal_id,
            numero_caja: this.numero,
            numero_pedido: this.pedido.numero_pedido,
            nombre_cliente: this.pedido.nombre_cliente || this.pedido.nombre_farmacia,
            direccion_cliente: this.pedido.direccion_cliente || this.pedido.nombre_farmacia,
            tipo: this.tipo_contenedor.id,
            tipo_pedido: this.pedido.esCliente?1:2,
        });
        if(this._snackBar.valError(validarCajaProducto)) return []
        var caja_cerrada =  validarCajaProducto.payload.caja_valida

        if (!caja_cerrada) {
            this._snackBar.open('La caja se encuentra cerrada', 'w');
            return;
        }

        const temporales = this.pedido.disponibilidad.existenciasProductos.filter(producto => producto.lote_seleccionado == true);

       var actualizarCajaDeTemporales =  await this.service.post('actualizarCajaDeTemporales', {
            temporales,
            numero_caja: this.numero,
            tipo: this.tipo_contenedor.id,
        });
        if(this._snackBar.valError(actualizarCajaDeTemporales)) return;

        await this.consultarDisponibilidadProducto();


    }

    seleccionarLote (row)
    {
        var continuar = true
        console.log("row >>> ", row);
        if (!row.seleccionado) {// valida que el lote este separado
            continuar = false
            this._snackBar.open('Debe seperar el lote primero.', 'w');
            return;
        }else if ('numero_caja' in row && row.numero_caja>0 )
        {
            continuar = false
            this._snackBar.open('Ya pertenece a una caja.', 'w');
            return;
        }

        this.pedido.disponibilidad.existenciasProductos = this.pedido.disponibilidad.existenciasProductos.map(producto => {
            if ( producto.item_id == row.item_id && continuar) { // busca el lote en el array
                var lote_seleccionado = ('lote_seleccionado' in producto && producto.lote_seleccionado == true) ? false : true ; // Modificamos el lote_seleccionado
              return { ...producto, lote_seleccionado }; // agrega el lote_seleccionado al arrau
            }
            return producto;
          });

    }

}
