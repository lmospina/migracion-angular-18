import PedidosFarmaciasQuery from './pedidosFarmacias.query';
// import OrdenesComprasQuery from './ordenesCompra.query';
// import TercerosController from '../terceros/terceros.controller';
import PedidosClienteHelper from './../pedidosCliente/pedidosCliente.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { promisify } = require('util');
import Global from '../../global_helpers/global.helpers';
import TercerosController from '../terceros/terceros.controller';
import ProductosHelper from '../productos/productos.helpers';
import PedidosHelper from '../pedidos/pedidos.helpers';
import { throws } from 'assert';
import { isThursday } from 'date-fns';


class PedidosFarmaciasHelper {
    pfQuery: PedidosFarmaciasQuery;
    pcHelper: PedidosClienteHelper;
    pHelper: ProductosHelper;
    pedHelper: PedidosHelper;
    // productosController: ProductosController;
    tercerosController : TercerosController;
    Error: Error;
    Global: any;

    constructor() {
        this.pfQuery = new PedidosFarmaciasQuery();
        // this.productosController = new ProductosController();
        this.pcHelper = new PedidosClienteHelper();
        this.pHelper = new ProductosHelper();
        this.pedHelper = new PedidosHelper();
        this.tercerosController = new TercerosController();
        this.Global = new Global();
    }


    /**
        * +Descripcion: Se usa en el kardex y conuslta los pedidos pendientes que tiene un producto
        * @return {response {error: bool, payload: any[]}}
    */
    async listarPedidosPendientesByProducto(data: any) {
        const result = await this.pfQuery.listarPedidosPendientesByProducto(data)
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No se encontraron pedidos pendientes, Farmacias'}
        return result;
    }


    /**
        * Descripcion: Obtiene los tipos de urgencia
        * @return {response {error: bool, payload: any[]}}
    */
    async consultarTiposUrgencia() {
        const result = await this.pfQuery.consultarTiposUrgencia()
        if(result.error) throw result;
        return result.payload;
    }


    /**
        * Descripcion: Obtiene el listado de pedidos farmacia
        * @return {response {error: bool, payload: any[]}}
    */
    async listarPedidos(data: any) {
        const result = await this.pfQuery.listarPedidos(data);
        if(result.error) throw result;
        return result.payload;
    }


    /**
        * Descripcion: Obtiene el listado de pedidos farmacia
        * @return {response {error: bool, payload: any[]}}
    */
    async listarProductosFarmacia(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, terminoBusqueda, tipoProductoId, tipoBusqueda, pagina, filtro) {
        console.log('listarProductosFarmacia', tipoPedido);
        let bodegasPedidos:any = [];
        if(tipoPedido == '0'){
            bodegasPedidos.push({
                empresa_id : empresaId,
                centro_utilidad_id :centroUtilidadId,
                bodega_id :bodegaId
            })
        } else {
            bodegasPedidos = await this.pcHelper.listarBodegasPedidos({sw_modulo: '0'});
            bodegasPedidos = bodegasPedidos.payload;
        }

        let response = bodegasPedidos.map(async bodega => {
            console.log('bodegasPedido', bodega);
            //const response = await this.pcQuery.listarProductosClientes(empresaId, centroUtilidadId, bodegaId, contratoClienteId, tipoProducto, tipoPedido, tipoBusqueda, tipoFiltro, terminoBusqueda, filtroAvanzado, pagina, bodega);
            let termino =  bodega.terminoBusqueda || terminoBusqueda;
            // return await this.pfQuery.listarProductosFarmacia(bodega.empresa_id, bodega.centro_utilidad_id, bodega.bodega_id, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, termino, tipoProductoId, tipoBusqueda, pagina, filtro, bodegasPedidos);
            return await this.pfQuery.listarProductosFarmacia(bodega.empresa_id, bodega.centro_utilidad_id, bodega.bodega_id, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, termino, tipoProductoId, tipoBusqueda, pagina, filtro, bodegasPedidos);
            });

        let resp = await Promise.all(response).then(async proms => {
            let productos = [];
            await proms.forEach((resultado) => {
                if(!resultado.error)
                    productos = [...productos, ...resultado.payload];
            })
            return {error: false, payload: productos}
        }).catch(err => {
                throw 'error' in err ? err : {error:  true, payload: err};
        });
        let productos:any = resp;

        if(productos.payload.length){
            let strStock = '';
            let strStockFrm = '';
            productos.payload.forEach(item => {
                strStockFrm += (strStockFrm ? ',' : '') + `'${item.codigo_producto}'`;
                item.en_farmacia_seleccionada = false;
                item.total_existencias_farmacias = 0;
            })
            const stockProducto = await this.pHelper.pQuery.consultarStockProductos(empresaDestino, bodegaDestino, strStockFrm, {activo: false});
            const stockProductoFrm = await this.pHelper.pQuery.consultarStockProductosFarmacia(empresaDestino, strStockFrm);
            productos.payload.forEach(item => {
                let stock = stockProducto.find(itm => itm.codigo_producto == item.codigo_producto);
                let stockFrm = stockProductoFrm.find(itm => itm.codigo_producto == item.codigo_producto);
                item.en_farmacia_seleccionada = stock?.codigo_producto ? true : false;
                item.total_existencias_farmacias = parseFloat(stockFrm?.existencia) || 0;
            })
        }

        return productos.payload;

    }


    /**
        * Descripcion: Obtiene el listado de pedidos farmacia
        * @return {response {error: bool, payload: any[]}}
    */
    //  async listarProductosFarmacia(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, terminoBusqueda, tipoProductoId, tipoBusqueda, pagina, filtro) {
    //     let productos:any =  await this.pfQuery.listarProductosFarmacia(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, terminoBusqueda, tipoProductoId, tipoBusqueda, pagina, filtro);
    //     if(productos.error) {msg: 'Error al buscar productos farmacia'};
    //     if(productos.payload.length){
    //         let strStock = '';
    //         let strStockFrm = '';
    //         productos.payload.forEach(item => {
    //             strStockFrm += (strStockFrm ? ',' : '') + `'${item.codigo_producto}'`;
    //             item.en_farmacia_seleccionada = 0;
    //             item.total_existencias_farmacias = 0;
    //         })
    //         const stockProducto = await this.pHelper.pQuery.consultarStockProductos(empresaDestino, bodegaDestino, strStockFrm, {activo: false});
    //         const stockProductoFrm = await this.pHelper.pQuery.consultarStockProductosFarmacia(empresaDestino, strStockFrm);
    //         productos.payload.forEach(item => {
    //             let stock = stockProducto.find(itm => itm.codigo_producto == item.codigo_producto);
    //             let stockFrm = stockProductoFrm.find(itm => itm.codigo_producto == item.codigo_producto);
    //             item.en_farmacia_seleccionada = stock?.existencia || 0;
    //             item.total_existencias_farmacias = stockFrm?.existencia || 0;
    //         })
    //     }
    //     return productos;
    // }


    /**
        * Descripcion: Permite buscar si algun usuario a guardado un producto en un temporal
        * @return {response {error: bool, payload: any[]}}
    */
    async buscarUsuarioBloqueo(farmaciaId: string, centroUtilidadId: string, codigoProducto: string, empresaOrigenProducto: string, centroUtilidadOrigenProducto: string, bodegaOrigenProducto: string, usuarioId: string) {
        let codigoTemporal = farmaciaId + centroUtilidadId + codigoProducto + empresaOrigenProducto + centroUtilidadOrigenProducto + bodegaOrigenProducto;
        return await this.pfQuery.buscarUsuarioBloqueo(codigoTemporal, usuarioId);
    }

    /**
        * Descripcion: Permite guardar el encabezado del pedido temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async guardarPedidoTemporal(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, empresaOrigen: string, centroUtilidadOrigen: string, bodegaOrigen: string, observacion: string, urgenciaId: string, tipo: number,usuarioId: string) {
        let cantidadTemporales = await this.pfQuery.existeRegistroEncabezadoTemporal(farmaciaDestino, centroUtilidadDestino, bodegaDestino, usuarioId);
        if(parseInt(cantidadTemporales) === 0){
            await this.pfQuery.insertarPedidoFarmaciaTemporal(farmaciaDestino, centroUtilidadDestino, bodegaDestino, empresaOrigen, centroUtilidadOrigen, bodegaOrigen, observacion, urgenciaId, tipo, usuarioId);
        } else {
            await this.pfQuery.actualizarRegistroEncabezadoTemporal(farmaciaDestino, centroUtilidadDestino, bodegaDestino, observacion, urgenciaId, usuarioId);
        }
        return true;
    }


    /**
        * Descripcion: Permite guardar el encabezado del pedido temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async ingresarDetallePedidoTemporal(numeroPedido: string, farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, cantidadSolicitada: number,  usuarioId: string, producto: any) {
        let prodto:any = await this.listarProductosFarmacia(producto.empresa_id, producto.centro_utilidad, producto.bodega, farmaciaDestino, centroUtilidadDestino, bodegaDestino, '0', producto.codigo_producto, '', '2', 1, {});
        console.log('prodto ******************', prodto);
        if(prodto.length === 0 || prodto.length > 1)
            throw {msg: 'No se encontro el producto.'};
        else if(!(prodto[0].disponibilidad_bodega >= cantidadSolicitada))
            throw {msg: 'Ya no hay disponibilidad para este producto'};
        await this.insertarDetallePedidoFarmaciaTemporal(numeroPedido, farmaciaDestino, centroUtilidadDestino, bodegaDestino, cantidadSolicitada, usuarioId, producto);
    }

    /**
        * Descripcion: Permite guardar el encabezado del pedido temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async insertarDetallePedidoFarmaciaTemporal(numeroPedido: string, farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, cantidadSolicitada: number,  usuarioId: string, producto: any) {
        let prodto:any = await this.pHelper.validarUnidadMedidaProducto(producto.codigo_producto, cantidadSolicitada);
        if(prodto.payload.length == 0)
            throw {msg: 'No se pudo verificar la unidad de medida.'};
        else if(prodto.payload[0].valido != '1')
            throw {msg: `La cantidad ingresada o existente '${cantidadSolicitada}' no se admite por la Unidad de Medida.`};
        await this.pfQuery.insertarDetallePedidoFarmaciaTemporal(numeroPedido, farmaciaDestino, centroUtilidadDestino, bodegaDestino, cantidadSolicitada, usuarioId, producto);
        return true;
    }



    /**
        * Descripcion: Crea un pedido farmacia a partir del temporal de farmacia
        * @return {response {error: bool, payload: any[]}}
    */
     async generarPedidoFarmacia(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, empresaId: string, centroUtilidadId: string, bodegaId: string, multiple: number, tipoProductoId: string, urgenciaId: string, observacion: string, usuarioId: string) {
        let trx = await this.pfQuery.knex.transaction();
        if(multiple == 1){
            let contraria = 0;
            let detalle = await this.pfQuery.listarDetallePedidoTemporal(farmaciaDestino, centroUtilidadDestino, bodegaDestino, usuarioId);
            detalle.forEach(item => {
                // codigo_producto: '2M001M001610032',
                // descripcion_producto: 'SONDA NELATON # 6  CX100 GCMEDICAS 1 UNIDAD | . X 1. MADHOS S A S',
                // cantidad_solicitada: 0,
                // cantidad_pendiente: 0,
                // tipo_producto_id: '4',
                // empresa_origen_producto: '03',
                // centro_utilidad_origen_producto: '1 ',
                // bodega_origen_producto: '03',
                // nombre_bodega: 'BODEGA DUANA'
                if(item.empresa_origen_producto != empresaId && item.centro_utilidad_origen_producto != centroUtilidadId && item.bodega_origen_producto != bodegaId)
                    contraria++;
                console.log('contraria *******************************************', contraria);

            })

        }





        let numeroPedido = await this.pfQuery.insertarPedidoFarmacia(farmaciaDestino, centroUtilidadDestino, bodegaDestino, empresaId, centroUtilidadId, bodegaId, observacion, null, tipoProductoId, urgenciaId, usuarioId, trx);
        await this.asignarResponsablesPedidos(numeroPedido, '0', null, usuarioId, trx);
        await this.pfQuery.terminarEstadoPedido(numeroPedido, ['0'], '1', trx);
        await this.pfQuery.insertarDetallePedidoFarmacia(numeroPedido, farmaciaDestino, centroUtilidadDestino, bodegaDestino, empresaId, centroUtilidadId, bodegaId, usuarioId, trx);
        await this.pfQuery.eliminarDetalleTemporalCompleto(farmaciaDestino, centroUtilidadDestino, bodegaDestino, usuarioId, trx);
        await this.pfQuery.eliminarRegistroEncabezadoTemporal(farmaciaDestino, centroUtilidadDestino, bodegaDestino, usuarioId, trx);
        await this.__guardarAutorizacionFarmacia(numeroPedido, trx);
        // trx.commit();
        trx.rollback();

        return true;
    }


    /**
        * Descripcion: Crea un pedido farmacia a partir del temporal de farmacia
        * @return {response {error: bool, payload: any[]}}
    */
     async asignarResponsablesPedidos(numeroPedido: string, estadoPedido: string, responsable: string, usuarioId: string, trx = null) {
        let estados = await this.pfQuery.consultarEstadosPedidoFarmacia(numeroPedido, estadoPedido, trx);
        console.log('asignarResponsablesPedidos *********************************');
        if(estados.length){
            console.log('actualizarResponsablesPedidos *********************************');
            this.pfQuery.actualizarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx);
        } else {
            console.log('insertarResponsablesPedidos *********************************');
            await this.insertarResponsablesPedidos(numeroPedido, estadoPedido, responsable, usuarioId, trx);
        }
        return true;
    }


    /**
        * Descripcion: Insetar responsable pedido farmacia.
        * @return {response {error: bool, payload: any[]}}
    */
     async insertarResponsablesPedidos(numeroPedido: string, estadoPedido: string, responsable: string, usuarioId: string, trx = null) {
        let solicitud_prod_a_bod_ppal_est_id;
        if (estadoPedido == '9' || estadoPedido == '3'){
            return 0;
        } else {
            solicitud_prod_a_bod_ppal_est_id = await this.pfQuery.insertarResponsablesPedidoFarmacia(numeroPedido, estadoPedido, responsable, usuarioId, trx);
            if(estadoPedido === '4' || estadoPedido == '5' || estadoPedido == '3' || estadoPedido == '9'){
                return 0;
            } else {
                let pedidoMultiple = await this.pfQuery.consultarPedidoMultipleFarmacia(numeroPedido, trx);
                if (pedidoMultiple.length > 0){
                    await this.pfQuery.actualizarResponsablePedidoFinalFarmacia(numeroPedido, usuarioId, trx);
                }else{
                    await this.pfQuery.actualizarResponsableAuditorBodegasFarmacia(numeroPedido, usuarioId, estadoPedido, trx)
                }
            }
            return solicitud_prod_a_bod_ppal_est_id;
        }

    }


    /**
        * Descripcion: Permite guardar el encabezado del pedido temporal
        * @return {response {error: bool, payload: any[]}}
    */
     async eliminarPedidoTemporal(farmaciaDestino: string, centroUtilidadDestino: string, bodegaDestino: string, usuarioId: any) {
        let trx = await this.pfQuery.knex.transaction();
        await this.pfQuery.eliminarDetalleTemporalCompleto(farmaciaDestino, centroUtilidadDestino, bodegaDestino, usuarioId, trx);
        await this.pfQuery.eliminarRegistroEncabezadoTemporal(farmaciaDestino, centroUtilidadDestino, bodegaDestino, usuarioId, trx);
        trx.commit();
        return false;
    }

    //SE PRETENDE REEEMPLAR POR UN INSERT UPDATE
    // /**
    //     * Descripcion: Insetar responsable pedido farmacia.
    //     * @return {response {error: bool, payload: any[]}}
    // */
    //  async __guardarAutorizacion(numeroPedido: string, trx = null) {
    //      let bloqueados = 0;
    //      let detalle = await this.pfQuery.consultarDetallePedido(numeroPedido, trx);
    //      if(!detalle.length){
    //         if(trx) trx.rollback();
    //         throw {msg: 'Error al obtener el detalle del pedido farmacia'}

    //      }
    //      for (var i = 0; i < detalle.length; i++) {
    //         if (detalle[i].bloqueado === '0')
    //             bloqueados++;
    //     }
    //     if(bloqueados > 0){
    //         this.pfQuery.actualizarEstadoActualPedido(numeroPedido, '10', trx);
    //     }
    //      console.log('detalle ***************************', detalle);
    //      return true;
    //  }


    /**
        * Descripcion: Ehecuta una consulta para insertar los bloquedos y en caso de que inserte unos
        * @return {response {error: bool, payload: any[]}}
    */
    async __guardarAutorizacionFarmacia(numeroPedido: string, trx = null) {
        let bloquedos = await this.pedHelper.pQuery.insertarAutoriacionesFarmacia(numeroPedido, trx);
        if(bloquedos > 0)
            this.pfQuery.actualizarEstadoActualPedido(numeroPedido, '10', trx);
        return true;
    }





    dynamicMultiSort(...args) {
        var _args = Array.prototype.slice.call(args); // slight deviation to base

        return function(a, b) {
            var i = 0, result = 0, numberOfProperties = _args.length;
            while (result === 0 && i < numberOfProperties) {
                result = this.dynamicSort(_args[i])(a, b);
                i++;
            }
            return result;
        };
    }
}

export default PedidosFarmaciasHelper;
