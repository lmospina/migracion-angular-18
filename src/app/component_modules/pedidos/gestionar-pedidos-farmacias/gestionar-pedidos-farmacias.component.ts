import { Component, OnInit, Inject } from '@angular/core';
import { ActivatedRoute, Router } from "@angular/router";
import { global } from '../../../helpers_g/global';
import Form from '../../../helpers_g/form';
import Fecha from '../../../helpers_g/fecha';
import Tabla from '../../../helpers_g/tabla';
import Texto from '../../../helpers_g/texto';
import { GestionarPedidosFarmaciasService } from '../../../services/pedidos/gestionar-pedidos-farmacias/gestionar-pedidos-farmacias.service';
import { DialogConfirmarComponent } from '../../../component_utilities/dialog-confirmar/dialog-confirmar.component';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { ListarProductosFarmaciaComponent } from './listar-productos-farmacia/listar-productos-farmacia.component'
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-gestionar-pedidos-farmacias',
  templateUrl: './gestionar-pedidos-farmacias.component.html',
  styleUrls: ['./gestionar-pedidos-farmacias.component.scss']
})
export class GestionarPedidosFarmaciasComponent implements OnInit {

    empresas:Array<any> = JSON.parse(localStorage.getItem("farmacias"));
    centrosUtilidad: any[] = [];
    bodegas: any[] = [];
    tiposUrgencia:Array<any> = [];
    laboratorios:Array<any> = [];
    pedido: any = {
        tipo: undefined,
        fechaCreacion: this.fecha.dateFrmt1(this.fecha.getFechaActual()),
        tipoProductoId: '',
        farmacia: undefined,
        esTemporal: false,
        centroUtilidad: undefined,
        bodega: undefined,
        tipoUrgencia:undefined,
        numeroPedido: undefined,
        observacion: 'Dusoft nuevo pedido farmacia',
        observacionAnterior: '',
        productos: []
    }
    columnas:any = {...this.tabla.columnas};
    readonly INDIVIDUAL = 0;
    readonly MULTIPLE = 1;



    tiposProducto: any = {
        '1' : {name: 'Normales',class: '_bg_success', id: '1', cod: 'N'},
        '2' : {name: 'Alto Costo',class: '_bg_danger', id: '2', cod: 'A'},
        '3' : {name: 'Controlados',class: '_bg_warning', id: '3', cod: 'C'},
        '4' : {name: 'Insumos',class: '_bg_primary', id: '4', cod: 'I'},
        '5' : {name: 'Neveras',class: '_bg_info', id: '5', cod: 'Ne'},
        '8' : {name: 'Nutricional',class: '_bg_info', id: '8', cod: 'Nu'},
        '6' : {name: 'Nevera AC',class: '_bg_ice', id: '6', cod: 'Ge'},
        '7' : {name: 'Monopol Estado',class: '_bg_purple', id: '7', cod: 'Ge'},
        '9' : {name: 'Gerencia',class: '_bg_warning', id: '9', cod: 'Ge'},
        '10' : {name: 'Unidosis',class: '_bg_brown', id: '10', cod: 'Ge'},
        '11' : {name: 'Cosmeticos',class: '_bg_pink', id: '11', cod: 'Ge'},
    };

    permisos:any = {
        modificarPedido: global.obtenerPermiso(this.service.modulo.opciones, 'sw_modificar_pedido'),
        modificacionEspecial: global.obtenerPermiso(this.service.modulo.opciones, 'sw_modificacion_especial_pedidos'),
        crearPedidos: global.obtenerPermiso(this.service.modulo.opciones, 'sw_crear_pedido'),
        eliminarTemporal: global.obtenerPermiso(this.service.modulo.opciones, 'sw_eliminar_temporal'),
    };

    constructor(
        public route: ActivatedRoute,
        private router: Router,
        public form: Form,
        public fecha: Fecha,
        public tabla: Tabla,
        public dialog: MatDialog,
        public texto: Texto,
        private service: GestionarPedidosFarmaciasService,
        private _snackBar: SnackBarService,
    ) { }

    ngOnInit(): void {
        this.consultarTiposUrgencia();
        this.listarLaboratorios();
        this.inicializarTabla()
        this.route.data.subscribe((data) => {
            this.pedido.tipo = data.tipo;
        });
        if(localStorage.getItem("farmacias")){
            let idx = null;
            this.empresas.forEach((item, ix) => {
                if(item.descripcion == 'FARMACIAS DUANA')
                    idx = ix;
            });
            if(idx > 0){
                this.pedido.farmacia = this.empresas[idx];
                this.obtenerCentroUtilidad(this.pedido.farmacia)
            }
        }
    }


    inicializarTabla() {
        let width = 90;
        let columns:any = [
            {name: 'Codigo', width},
            {name: 'Descripción', prop: 'descripcion_producto', width: 400},
            {name: 'Bodega', prop: 'nombre_bodega',width: 20},
            {name: 'Solicitado', prop: 'cantidad_solicitada', width: 20},
            {name: 'Cantidad Pendiente', width: 20},
            {name: 'Modificar Cantidad', prop: 'cantidad_solicitada', width: 20},
        ];
        if(!this.pedido.numeroPedido)
        columns.push({name: 'Opciones', width});
        this.columnas.cols = columns;
        console.log('this.columnas.cols', this.columnas.cols);
    }





    // async obtenerCentroUtilidad(empresaId){
    //     this.centrosUtilidad = [];
    //     this.bodegas = [];
    //     let response = await this.service.getAth('obtenerCentrosUtilidadEmpresa', {empresa_id: empresaId});
    //     if(this._snackBar.valError(response)) return [];
    //     this.centrosUtilidad = response.payload;
    //     this.pedido.centroUtilidad = undefined;
    //     this.pedido.bodega = undefined;
    // }


    async obtenerCentroUtilidad(empresa){
        console.log('empresa**************', empresa);
        this.centrosUtilidad = [];
        this.bodegas = [];
        this.centrosUtilidad = empresa.centros;
        this.clear();
        this.pedido.centroUtilidad = undefined;
        this.pedido.bodega = undefined;
    }

    // async obtenerBodegas(centroUtilidadId){
    //     this.bodegas = [];
    //     let response = await this.service.getAth('obtenerBodegasEmpresaCentroUtilidad', {empresa_id: this.pedido.farmacia.empresa_id,  centro_utilidad_id: centroUtilidadId});
    //     if(this._snackBar.valError(response)) return [];
    //     this.bodegas = response.payload;
    // }

    async obtenerBodegas(centroUtilidad){
        this.clear();
        this.bodegas = [];
        this.bodegas = centroUtilidad.bodegas;
        this.pedido.bodega = undefined;
    }

    async consultarTiposUrgencia(){
        let tiposUrgencia = await this.service.get('consultarTiposUrgencia', {});
        console.log('tiposUrgencia', tiposUrgencia.payload);
        this.tiposUrgencia = tiposUrgencia.payload;
    }

    async listarLaboratorios(){
        let laboratorios = await this.service.get('listarLaboratorios', {});
        this.laboratorios = laboratorios.payload;
    }


    buscarProductos(): void {
        const dialogRef = this.dialog.open(ListarProductosFarmaciaComponent, {
            data: {...this.pedido, laboratorios: this.laboratorios}, width: '100%', maxWidth: '95vw', maxHeight: '90vh', height: '100%',
        });

        dialogRef.afterClosed().subscribe(async result => {
            console.log('result ******-------------------', result);
            if(typeof result === "object"){
                if(!this.pedido.esTemporal){
                    this.pedido.esTemporal = result.esTemporal;
                    this.pedido.observacionAnterior = this.pedido.observacion;
                    this.pedido.multiple = this.pedido.tipo;
                } if(this.texto.isEmpty(this.pedido.tipoProductoId, true))
                    this.pedido.tipoProductoId = result.tipoProductoId;

                let detalle = await this.consultarDetallePedidoTemporal();
                console.log('detalle ****************************', detalle);
                this.pedido.productos = detalle;

            }
            console.log('this.pedido.esTemporal', this.pedido.esTemporal);
            console.log('this.pedido.tipoProductoId', this.pedido.tipoProductoId);

            //se agrega ya que por alguna razon sobreecribe la tabla por lo cual se inicializa de nuevo
            // this.inicializarTabla();
            // console.log('result ***********************************************', result);
            // if(result.numeroCotizacion && !this.pedido.numeroCotizacion){
            //     this.pedido.numeroCotizacion = result.numeroCotizacion;
            //     this.pedido.tipoProductoId = result.tipoProductoId;
            // }
            // if(result.change){
            //     console.log('result *************************++', this.misColumnas);
            //     await this.consultarDetalleCotizacion();
            // }


        });
    }

    asignar(campo:string, $event, padre = undefined){
        if(padre){
          this[padre][campo] = $event;
        }else {
          this[campo] = $event;
        }
    }

    validarCampos(){
        let ped = this.pedido;
        console.log('ped.tipo >= 0' , ped.tipo >= 0)
        console.log('ped.tipoUrgencia' , ped.tipoUrgencia ? true : false)
        console.log('ped.empresa' , ped.empresa ? true : false)
        console.log('ped.centroUtilidad' , ped.centroUtilidad ? true : false)
        console.log('ped.bodega' , ped.bodega ? true : false)
        console.log('ped.observacion.length > 5' , ped.observacion.length > 5)
        return ped.tipo >= 0 && ped.tipoUrgencia && ped.farmacia && ped.centroUtilidad && ped.bodega && ped.observacion.length > 5;
    };



    async consultarEncabezadoTemporal(bodega){
        let encabezados = await this.consultarEncabezadoPedidoTemporal(bodega);
        if(encabezados.length > 0){
            let urgencia = this.tiposUrgencia.find(item => item.urgencia_id == encabezados[0].urgencia_id);
            this.pedido.tipoUrgencia = urgencia;
            this.pedido.observacion = encabezados[0].observacion;
            this.pedido.esTemporal = true;
            this.pedido.multiple = encabezados[0].multiple;
            this.pedido.observacionAnterior = this.pedido.observacion;
            let detalle = await this.consultarDetallePedidoTemporal();
            console.log('detalle ****************************', detalle);
            if(detalle.length)
                this.pedido.tipoProductoId = detalle[0].tipo_producto_id;
            this.pedido.productos = detalle;
            this.inicializarTabla();
        }
    }

    async consultarDetallePedidoTemporal(){
        let detalle = await this.service.get('listarDetallePedidoTemporal', {
            farmaciaDestino: this.pedido.farmacia.empresa_id,
            centroUtilidadDestino: this.pedido.centroUtilidad.centro_utilidad_id,
            bodegaDestino: this.pedido.bodega.bodega_id,
        });
        if(this._snackBar.valError(detalle)) return [];
        return detalle.payload;
    }


    async consultarEncabezadoPedidoTemporal(bodega = null){
        let bod = bodega || this.pedido.bodega;
        let encabeado  = await this.service.get('consultarPedidoFarmaciaTemporal', {
            farmaciaDestino: this.pedido.farmacia.empresa_id,
            centroUtilidadDestino: this.pedido.centroUtilidad.centro_utilidad_id,
            bodegaDestino: bod.bodega_id
        });
        if(this._snackBar.valError(encabeado)) return [];
        return encabeado.payload;
    }

    habilitarIncluirProductos(){
        if(this.pedido.numeroPedido)
            return (this.permisos.modificacionEspecial);
        else
            return (this.permisos.crearPedidos && !this.pedido.temporalId) || (this.pedido.temporalId && (this.permisos.modificarPedido || this.pedido.creado));
    };


    eliminarProducto(row){
        console.log('row ************************************', row);
        if(!this.validaEliminacion(row) && this.permisos.eliminarTemporal){
            const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                data: {title: 'Desea eliminar el producto?', mensaje: row.codigo_producto + ' - ' + row.descripcion_producto + ' Cant: ' + row.cantidad_solicitada},
            });

            dialogRef.afterClosed().subscribe(async result => {
                if(result === true)
                    await this.onConfirmarEliminarProducto(row);
            })
        }
    }

    async onConfirmarEliminarProducto(producto){
        if(this.pedido.esTemporal){
            let response = await this.eliminarProductoTemporal(producto);
            if(response){
                this._snackBar.open(`Se ha eliminado el producto correctamente.`);
                let detalle = await this.consultarDetallePedidoTemporal();
                this.pedido.productos = detalle;
            }
        } if(this.pedido.numeroPedido) {

        }

    }

    async eliminarProductoTemporal(prod){
        let response = await this.service.post('eliminarRegistroDetalleTemporal', {
            farmaciaDestino: this.pedido.farmacia.empresa_id,
            centroUtilidadDestino: this.pedido.centroUtilidad.centro_utilidad_id,
            bodegaDestino: this.pedido.bodega.bodega_id,
            empresaOrigenProducto: prod.empresa_origen_producto,
            centroUtilidadOrigenProducto: prod.centro_utilidad_origen_producto,
            bodegaOrigenProducto: prod.bodega_origen_producto,
            codigoProducto: prod.codigo_producto,
        });
        if(this._snackBar.valError(response)) return false;
        return response.payload;
    }


    validaEdicion(data){
        return (data.cantidad_pendiente===0 || data.cantidad_solicitada === data.cantidad_pendiente)?true:false;
    }

    onHabilitarCantidad(data){
        return data.cantidad_solicitada === data.cantidad_pendiente;
    }


    validaEliminacion(data){
        let valida = false;
        if(!this.texto.isEmpty(this.pedido.numeroPedido))
            valida = (data.cantidad_pendiente < data.cantidad_solicitada)?true:false;
        return valida;
    }

    clear(){
        this.pedido.esTemporal = false;
        this.pedido.tipoProductoId = '';
        this.pedido.numeroPedido = '';
        this.pedido.productos = [];
        this.pedido.observacion = '';
        this.pedido.tipoUrgencia = undefined;
    }


    volver(){
        this.router.navigate(['/pedidos/#/ListarPedidosFarmacias']);
    }

    onEliminarPedidoTemporal(){
        if(!this.pedido.numeroPedido){
            const dialogRef = this.dialog.open(DialogConfirmarComponent, {
                data: {title: 'Desea eliminar el temporal?', mensaje: 'Esta seguro que desea eliminar el temporal?'},
            });

            dialogRef.afterClosed().subscribe(async result => {
                if(result === true)
                    if(await this.eliminarTemporal()){
                        this._snackBar.open('Se elimino correctamente el temporal.');
                        this.pedido.centroUtilidad = undefined;
                        this.pedido.bodega = undefined;
                        this.clear();
                    }
            })
        }
    }


    async eliminarTemporal(){
        let response = await this.service.post('eliminarPedidoTemporal', {
            farmaciaDestino: this.pedido.farmacia.empresa_id,
            centroUtilidadDestino: this.pedido.centroUtilidad.centro_utilidad_id,
            bodegaDestino: this.pedido.bodega.bodega_id,
        });
        if(this._snackBar.valError(response)) return false;
        return true;
    }

    async actualizarObservacion(){
        if(this.pedido.observacion != this.pedido.observacionAnterior){
            let observacion = await this.service.post('actualizarCabeceraTemporal', {
                farmaciaDestino: this.pedido.farmacia.empresa_id,
                centroUtilidadDestino: this.pedido.centroUtilidad.centro_utilidad_id,
                bodegaDestino: this.pedido.bodega.bodega_id,
                observacion: this.pedido.observacion
            })
            if(this._snackBar.valError(observacion)) return;
            this.pedido.observacionAnterior = this.pedido.observacion;
        } else
            this._snackBar.open('Se actualizo correctamente la observación.');
    }

    async onGenerarPedido(){
        if(this.pedido.productos.length){
            if(!(this.pedido.multiple != null && this.pedido.multiple != this.pedido.tipo)){
                let pedidos = await this.generarPedido();
                if(pedidos){
                    this.pedido.esTemporal = false;
                    this.pedido.numeroPedido = pedidos.pedidoFarmacia;
                    this.inicializarTabla();
                    if(this.pedido.tipo == this.MULTIPLE)
                        this._snackBar.open(`Pedido Generado Correctamente No . ${pedidos.pedidoCliente} Pedido Farmacia No. ${pedidos.pedidoFarmacia}`);
                    else
                        this._snackBar.open('Pedido Generado Correctamente');
                }


                console.log('pedidos *********************************', pedidos);

            } else
                this._snackBar.open('Verifique el tipo de pedido.', 'e');
        } else
            this._snackBar.open('El temporal debe tener productos.', 'e');
    }

    async generarPedido(){
        console.log('this.emp', this.service.emp);
        let response:any = await this.service.post('generarPedidoFarmacia', {
            farmaciaDestino: this.pedido.farmacia.empresa_id,
            centroUtilidadDestino: this.pedido.centroUtilidad.centro_utilidad_id,
            bodegaDestino: this.pedido.bodega.bodega_id,
            tipoProductoId: this.pedido.tipoProductoId,
            observacion: this.pedido.observacion,
            urgenciaId: this.pedido.tipoUrgencia.urgencia_id,
            multiple: this.pedido.multiple
        })
        if(this._snackBar.valError(response)) return null;
        return response.payload;
    }

    async generarPdf(){
        let pdf:any = await this.service.get('generarPdf', {
            farmaciaDestino: this.pedido.farmacia.empresa_id,
            centroUtilidadDestino: this.pedido.centroUtilidad.centro_utilidad_id,
            bodegaDestino: this.pedido.bodega.bodega_id,
            numeroPedido: 356444,
            nombreUsuario: this.service.emp.nombreUsuario
        });
        if(this._snackBar.valError(pdf)) return;
        // let namePdf = '../../../../assets/documents_generated/generals/'+pdf.payload.namePdf
        // window.open(namePdf, '_blank')

    }

}
