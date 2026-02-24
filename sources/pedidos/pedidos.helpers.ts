import pedidosQuery from './pedidos.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import PedidosClienteHelper from './../pedidosCliente/pedidosCliente.helpers';
import PedidosFarmaciasController from './../pedidosFarmacias/pedidosFarmacias.controller';


class PedidosHelper {
    psQry: pedidosQuery;
    Error: Error;
    Glb: Global;

    constructor() {
        this.psQry = new pedidosQuery();
        this.Error = new Error();
        this.Glb = new Global();
    }


    psfsCtl(): PedidosFarmaciasController { return new PedidosFarmaciasController(); }
    pscsHlp(): PedidosClienteHelper { return new PedidosClienteHelper(); }


    async consultarLogs(obj:any){
        const result = await this.psQry.consultarLogs(obj);
        if(result.error) throw {error:true,  msg: 'Error al consultar autorizacion'};
        return result;
    }
    async consultarDisponibilidadProducto(obj){
        let tipoPedido = (obj.identificador === 'FM') ? 1 : 0;
        let estadoAprobacion;
        let verificacionProduco = await this.psQry.listarVerificacionProductos(obj.numeroPedido, obj.codigoProducto, tipoPedido, true, 1);
        estadoAprobacion =  (verificacionProduco.length > 0)? verificacionProduco[0].estado : '1'
        const existenciasProductos = await this.psQry.consultarExistenciasProducto(obj.empresaId, obj.centroUtilidadId, obj.bodegaId, obj.codigoProducto, {activos:true, estadoAprobacion})
        console.log('existenciasProductos ::::::::::::::', existenciasProductos);
        let disponibilidad = await this.calcularDisponibilidadProducto(obj.identificador, obj.empresaId, obj.bodegaId, obj.numeroPedido, obj.codigoProducto, obj.estadoAprobacion);
        console.log('disponibilidad ::::::::::::::', disponibilidad);
        return {
            existenciasProductos,
            disponibilidad_bodega: disponibilidad.disponible_bodega,
            estado:disponibilidad.estado,
            stock:disponibilidad.stock
        };
    }



    async obtenerDisponibilidadLotesProducto(data){
        let lotes = await this.psQry.consultarExistenciasProducto(data.empresa, data.centroUtilidad, data.bodega, data.codigoProducto, data);
        console.log('lotes ::::::::::::::::::::::::::::', lotes);
        let disp;
        if(data.dispobibilidad){
            disp = await this.pscsHlp().pscsQry.listarProductoDisponibilidad(data);
            console.log('disp ::::::::::::::::::::::::::::', disp);
            let pendiente = parseFloat(disp?.cantidad_total_pendiente);
            lotes = lotes.map(lote => {
                if (pendiente > 0) {
                    let existencia = parseFloat(lote.existencia_actual) || 0;
                    if (existencia > 0) {
                        let aRestar = Math.min(existencia, pendiente);
                        lote.disp = existencia - aRestar;
                        pendiente -= aRestar;
                    }
                } else lote.disp = lote.existencia_actual;
                
                return lote;
            });       
        }
        return {lotes, cantidadPpendiente: disp?.cantidad_total_pendiente || 0};
    }



    async calcularDisponibilidadProducto(identificador, empresaId, bodegaId, numeroPedido, codigoProducto, estadoAprobacion){
        let stock:any = 0;
        let cantidad_total_pendiente = 0;
        let cantidad_total_despachada = 0;
        let cantidad_total_solicitada = 0;
        let cantidad_despachos = 0;
        let cantidad_despachada:any = 0;
        let disponible_bodega = 0;
        let cantidad_reservada_temporales:any = 0;

        if (identificador === 'CL') {
            //Consulta el pedido de clintes para obtener la fecha de registro
            let pedido = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.consultarPedido(numeroPedido);
            let fechaRegistroPedido = pedido.fecha_registro;
            let cantidad_total_pendiente = await this.psQry.consultarCantidadTotalPendienteProducto(empresaId, bodegaId, codigoProducto, fechaRegistroPedido);
            cantidad_total_pendiente = cantidad_total_pendiente || 0;
            let cantidad_temporal_farmacia = await this.psfsCtl().psfsHlp.psfsQry.calcularCantidadReservadaTemporalesFarmaciasPorFecha(empresaId, bodegaId, codigoProducto, fechaRegistroPedido);
            cantidad_temporal_farmacia = cantidad_temporal_farmacia || 0;
            let cantidad_temporal_clientes = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.calcularCantidadReservadaTemporalesClientesPorFecha(empresaId, bodegaId, codigoProducto, fechaRegistroPedido);
            cantidad_temporal_clientes = cantidad_temporal_clientes || 0;
            cantidad_reservada_temporales = cantidad_temporal_farmacia + cantidad_temporal_clientes;
            // Se extrae del pedido, el codigo seleccionado para conocer la cantidad que y ha sido despachada hasta el momento
            let producto = pedido.detalle.find(el => el.codigo_producto === codigoProducto);
            if(!producto) throw {msg: 'El pedido no pudo ser identificado'};
            cantidad_despachada = producto.cantidad_despachada;
            // se consulta el total de existencias del producto seleccionado
            let stock_producto = await this.psQry.consultarStockProducto(empresaId, bodegaId, codigoProducto, {});
            stock = (stock_producto && stock_producto.length === 1) ? stock_producto[0].existencia : 0;


            //Producto bloqueado por compras, stock se deja en 0 para la formula de disponible
            if (stock_producto  && stock_producto[0].estado === '0' && estadoAprobacion !== '1') {
                stock = 0;
            }
            // Se aplica la Formula de Disponibilidad producto
            //Se agrega validacion para casos especiales donde el stock es igual a la cantidad despachada de un pedido con pendientes
            // //12-04-2016
            if (parseInt(cantidad_despachada) === parseInt(stock)) {
                cantidad_despachada = 0;
            }


            //Correccion de bug de stock en calculo de disponible
            if(parseInt(stock) < parseInt(cantidad_despachada)){
                disponible_bodega = (parseInt(stock) + parseInt(cantidad_despachada)) - parseInt(cantidad_total_pendiente) - parseInt(cantidad_despachada) - cantidad_reservada_temporales;
//                                        console.log('disponible bodega 1', disponible_bodega);
            } else if(parseInt(cantidad_total_pendiente) === 0 && parseInt(cantidad_reservada_temporales) === 0) {

                disponible_bodega = parseInt(stock);
//                                        console.log('disponible bodega 2', disponible_bodega);

            } else {
                 /*
                 * se comenta siguiente linea, porque cuando hay mas de un despacho se esta restando la reserva del pedido X a la disponibilidad del mismo pedido y por el contrario se debe obviar
                 */
                 disponible_bodega = parseInt(stock) - parseInt(cantidad_total_pendiente)  - cantidad_reservada_temporales;
//                                         disponible_bodega = parseInt(stock) - parseInt(cantidad_total_pendiente) - parseInt(cantidad_despachada) - cantidad_reservada_temporales;
            }

            disponible_bodega = (disponible_bodega < 0) ? 0 : disponible_bodega;
            disponible_bodega = (disponible_bodega > stock) ? stock : disponible_bodega;

            return {
                codigo_producto: codigoProducto,
                disponible_bodega: disponible_bodega,
                estado: (stock_producto) ? stock_producto[0].estado : '0',
                //Se regresa el stock asi el producto este inactivo.
                stock: (stock_producto && stock_producto.length === 1) ? stock_producto[0].existencia : 0
            };
        } else {
            let pedido = await this.psfsCtl().psfsHlp.consultarPedido(numeroPedido, empresaId);
            let fechaRegistroPedido = pedido.fecha_registro_pedido;
            let cantidad_total_pendiente = await this.psQry.consultarCantidadTotalPendienteProducto(empresaId, bodegaId, codigoProducto, fechaRegistroPedido);
            cantidad_total_pendiente = cantidad_total_pendiente || 0;
            let cantidad_temporal_farmacia = await this.psfsCtl().psfsHlp.psfsQry.calcularCantidadReservadaTemporalesFarmaciasPorFecha(empresaId, bodegaId, codigoProducto, fechaRegistroPedido);
            cantidad_temporal_farmacia = cantidad_temporal_farmacia || 0;
            let cantidad_temporal_clientes = await this.psfsCtl().psfsHlp.pscsCtl().pscsHlp.pscsQry.calcularCantidadReservadaTemporalesClientesPorFecha(empresaId, bodegaId, codigoProducto, fechaRegistroPedido);
            cantidad_temporal_clientes = cantidad_temporal_clientes || 0;
            cantidad_reservada_temporales = cantidad_temporal_farmacia + cantidad_temporal_clientes;
            console.log('pedido ::::::::::::::::::::', pedido);
            // Se extrae del pedido, el codigo seleccionado para conocer la cantidad que y ha sido despachada hasta el momento
            let producto = pedido.detalle.find(el => el.codigo_producto === codigoProducto);
            if(!producto) throw {msg: 'El pedido no pudo ser identificado'};
            cantidad_despachada = producto.cantidad_despachada;
            cantidad_despachos += producto.cantidad_temporalmente_separada;
            console.log('cantidad_despachos ::::::::::::::::::::', cantidad_despachos);
            cantidad_despachada = cantidad_despachada + cantidad_despachos;
            // se consulta el total de existencias del producto seleccionado
            let stock_producto = await this.psQry.consultarStockProducto(empresaId, bodegaId, codigoProducto, {});
            stock = (stock_producto && stock_producto.length === 1) ? stock_producto[0].existencia : 0;

            //Producto bloqueado por compras, stock se deja en 0 para la formula de disponible
            if (stock_producto[0].estado === '0' && estadoAprobacion !== '1')
                stock = 0;

            // Se aplica la Formula de Disponibilidad producto
            //Se agrega validacion para casos especiales donde el stock es igual a la cantidad despachada de un pedido con pendientes
            //12-04-2016
            if (parseInt(cantidad_despachada) === parseInt(stock)) {
                cantidad_despachada = 0;
            }

            //Correccion de bug de stock en calculo de disponible
            if(parseInt(stock) < parseInt(cantidad_despachada)){
                disponible_bodega = (parseInt(stock) + parseInt(cantidad_despachada)) - parseInt(cantidad_total_pendiente) - parseInt(cantidad_despachada) - cantidad_reservada_temporales;
            } else if(parseInt(cantidad_total_pendiente) === 0 && parseInt(cantidad_reservada_temporales) === 0) {

                disponible_bodega = parseInt(stock);
            }else {
                /*
                    * se comenta siguiente linea, porque cuando hay mas de un despacho se esta restando la reserva del pedido X a la disponibilidad del mismo pedido y por el contrario se debe obviar
                    */
//                                        disponible_bodega = parseInt(stock) - parseInt(cantidad_total_pendiente) - parseInt(cantidad_despachada) - cantidad_reservada_temporales;
            disponible_bodega = parseInt(stock) - parseInt(cantidad_total_pendiente) - cantidad_reservada_temporales;

            }

            //disponible_bodega = parseInt(stock) - parseInt(cantidad_total_pendiente) - parseInt(cantidad_despachada) - parseInt(cantidad_reservada_temporales);
            disponible_bodega = (disponible_bodega < 0) ? 0 : disponible_bodega;
            disponible_bodega = (disponible_bodega > stock) ? stock : disponible_bodega;

            return {
                codigo_producto: codigoProducto,
                disponible_bodega: disponible_bodega,
                estado: (estadoAprobacion === '1' && stock_producto[0].estado === '0' ) ? "3" : stock_producto[0].estado,
                //Se regresa el stock asi el producto este inactivo.
                stock: (stock_producto && stock_producto.length === 1) ? stock_producto[0].existencia : 0
            };
        }
    }

    async __guardarAutorizacionFarmacia(numeroPedido:string, trx = null){
        const bloqueados = await this.psQry.insertarAutoriacionesFarmacia(numeroPedido, trx);
        console.log('bloqueados ******************************************************++', bloqueados);

        return true;
    }


    //------------------------------------------------------------------------------------------------
    //Productos
    //------------------------------------------------------------------------------------------------


    async validarUnidadMedidaProducto(codigo_producto: string, cantidad: number){
        const result = await this.psQry.validarUnidadMedidaProducto(codigo_producto, cantidad)
        .then(resultado =>{
            return resultado;
        }).catch(err => {
            throw {error:true, payload:err};
        })
        return result;
    }

    async consultarPrecioReguladoProducto(empresaId: string, codigoProducto: string, contratoId: number | string, consolidado = false, terminoBusqueda = ''){
        const result = await this.psQry.consultarPrecioReguladoProducto(empresaId, codigoProducto, contratoId, consolidado, terminoBusqueda)
        .then(resultado =>{
            return resultado;
        }).catch(err => {
            throw {error:true, payload:err};
        })
        return result;
    }


    async validarProducto(codigoProducto: string, especial = false){
        const result = await this.psQry.validarProducto(codigoProducto, especial);
        if(result.error) throw result;
        return result.payload;
    }

    async validarProductoConValidacion(codigoProducto: string, validar = true){
        const result = await this.psQry.validarProducto(codigoProducto);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'El producto no fue encontrado.'};
        return result.payload;
    }

    async __consultarStockProducto(empresaDestinoId,bodegaDestinoId, productos){
        console.log('empresaDestinoId :::::::::::::', empresaDestinoId);
        console.log('bodegaDestinoId :::::::::::::', bodegaDestinoId);
        console.log('productos :::::::::::::', productos);
        let stockProductos = await this.psQry.consultarStockProductos(empresaDestinoId, bodegaDestinoId, productos.map(item => `'${item.codigo_producto}'`).join(','), {activo: false});
        console.log('stockProductos :::::::::::::', stockProductos);
        productos.forEach(_producto => {
            let _productoStock = stockProductos.find(item => item.codigo_producto == _producto.codigo_producto);
            _producto.total_existencias_farmacias = (_productoStock && _productoStock?.existencia !== null) ? parseInt(_productoStock.existencia) : 0;
            _producto.en_farmacia_seleccionada = (_productoStock && _productoStock?.existencia !== null) ? true : false;
        })
        return productos;
    }

    // Unifica los lotes para que no se repitan  los productos ya que puede que tengan varios lotes
    unificarLotesDetalle(detalle) {
        let tmpProductos = {};
        detalle.forEach(lote => {
            let _lote = tmpProductos[lote.codigo_producto];
            if(_lote){
                lote.cantidad_ingresada += _lote.cantidad_ingresada;
                lote.cantidad_pendiente -= _lote.cantidad_ingresada;
                if (lote.auditado === '1') lote.auditado = _lote.auditado;
            } else tmpProductos[lote.codigo_producto] = lote;
        })
        return Object.values(tmpProductos);
        // console.log('detalle:::::::::::::::::::::::::::::::::::::', detalle);
        // var that = this;
        // for (var i in detalle) {
        //     var lote = detalle[i];
        //     console.log('detalle :::::::::::::::::', detalle.length, i);
        //     for (var ii in detalle) {
        //         var _lote = detalle[ii];
        //         console.log('detalle :::::::::::::::::', detalle.length, i, ii);
        //         //se unifica el lote
        //         if (_lote.codigo_producto === lote.codigo_producto && lote.item_id !== _lote.item_id) {
        //             console.log('detalle yesssssssssssss', detalle.length, i, ii);
        //             lote.cantidad_ingresada += _lote.cantidad_ingresada;
        //             lote.cantidad_pendiente -= _lote.cantidad_ingresada;

        //             if (lote.auditado === '1') {
        //                 lote.auditado = _lote.auditado;
        //             }

        //             detalle.splice(ii, 1);
        //             that.unificarLotesDetalle(detalle);
        //             break;
        //         }
        //     }

        // }
        // return detalle;
    }
}

export default PedidosHelper;
