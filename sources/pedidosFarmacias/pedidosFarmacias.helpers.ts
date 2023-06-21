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
import { C } from '@angular/cdk/keycodes';
import { da } from 'date-fns/locale';


class PedidosFarmaciasHelper {
    pfQuery: PedidosFarmaciasQuery;
    // productosController: ProductosController;
    // tercerosController : TercerosController;
    Error: Error;
    redis_client:any;
    token_expiration:any;
    clave_temporal_expiracion:any;
    ttl:any;
    Global: any;

    constructor() {
        this.pfQuery = new PedidosFarmaciasQuery();
        // this.productosController = new ProductosController();
        // this.tercerosController = new TercerosController();
        this.Error = new Error();
        this.redis_client = new Redis().redis_client;
        this.token_expiration = 60 * 60; //(1 hora (el valor es en segundos))
        this.clave_temporal_expiracion = 60 * 3;//3 minuto;
        this.ttl = promisify(this.redis_client.ttl).bind(this.redis_client);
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
