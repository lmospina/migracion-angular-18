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


class PedidosFarmaciasHelper {
    pfQuery: PedidosFarmaciasQuery;
    pcHelper: PedidosClienteHelper;
    pHelper: ProductosHelper;
    // productosController: ProductosController;
    tercerosController : TercerosController;
    Error: Error;
    Global: any;

    constructor() {
        this.pfQuery = new PedidosFarmaciasQuery();
        // this.productosController = new ProductosController();
        this.pcHelper = new PedidosClienteHelper();
        this.pHelper = new ProductosHelper();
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
    async listarProductosFarmaciaTwo(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, terminoBusqueda, tipoProductoId, tipoBusqueda, pagina, filtro) {
        console.log('listarProductosFarmacia', tipoPedido);
        let bodegasPedidos:any = [];
        if(tipoPedido == '1'){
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
            return await this.pfQuery.listarProductosFarmacia(bodega.empresa_id, bodega.centro_utilidad_id, bodega.bodega_id, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, termino, tipoProductoId, tipoBusqueda, pagina, filtro);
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
        let prods:any = resp.payload;
        let _this = this;
        console.log('prods ************** *********************************', prods);
        // prods = prods.sort(function(){
        //     return _this.dynamicMultiSort(['codigo_producto'], ['bodega']);
        // });
        console.log('args *********************************', prods);
        return resp;

    }


    /**
        * Descripcion: Obtiene el listado de pedidos farmacia
        * @return {response {error: bool, payload: any[]}}
    */
     async listarProductosFarmacia(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, terminoBusqueda, tipoProductoId, tipoBusqueda, pagina, filtro) {
        let productos:any =  await this.pfQuery.listarProductosFarmacia(empresaId, centroUtilidadId, bodegaId, empresaDestino, centroUtilidadDestino, bodegaDestino, tipoPedido, terminoBusqueda, tipoProductoId, tipoBusqueda, pagina, filtro);
        if(productos.error) {msg: 'Error al buscar productos farmacia'};
        let strStock = '';
        let strStockFrm = '';
        productos.payload.forEach(item => {
            strStock += (strStock ? ',' : '') + `('${empresaDestino}', '${item.codigo_producto}', '${bodegaDestino}')`;
            strStockFrm += (strStockFrm ? ',' : '') + `'${item.codigo_producto}'`;
            item.en_farmacia_seleccionada = 0;
            item.total_existencias_farmacias = 0;
        })

        const stockProducto = await this.pHelper.consultarStockProductos(strStock, {activo: false});
        const stockProductoFrm = await this.pHelper.consultarStockProductosFarmacia(empresaDestino , strStockFrm);
        console.log('str ****************************', strStock);
        console.log('obj ****************************', stockProductoFrm);
        console.log('obj ****************************', stockProducto);

        return productos;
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
