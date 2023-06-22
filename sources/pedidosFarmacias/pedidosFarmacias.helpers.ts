import PedidosFarmaciasQuery from './pedidosFarmacias.query';
// import OrdenesComprasQuery from './ordenesCompra.query';
// import ProductosController from './../productos/productos.controller';
// import TercerosController from '../terceros/terceros.controller';
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { promisify } = require('util');
import Global from '../../global_helpers/global.helpers';
import TercerosController from '../terceros/terceros.controller';


class PedidosFarmaciasHelper {
    pfQuery: PedidosFarmaciasQuery;
    // productosController: ProductosController;
    tercerosController : TercerosController;
    Error: Error;
    Global: any;

    constructor() {
        this.pfQuery = new PedidosFarmaciasQuery();
        // this.productosController = new ProductosController();
        this.tercerosController = new TercerosController();
        this.Global = new Global();
    }

    async listarPedidosPendientesByProducto(data: any) {
        const result = await this.pfQuery.listarPedidosPendientesByProducto(data)
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No se encontraron pedidos pendientes, Farmacias'}
        return result;
    }


    async consultarTiposUrgencia() {
        const result = await this.pfQuery.consultarTiposUrgencia()
        if(result.error) throw result;
        return result.payload;
    }


    async listarPedidos(data: any) {
        const result = await this.pfQuery.listarPedidos(data);
        if(result.error) throw result;
        return result.payload;
    }
}

export default PedidosFarmaciasHelper;
