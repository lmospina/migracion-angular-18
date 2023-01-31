import PedidosClienteQuery from './pedidosCliente.query';
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { promisify } = require('util');
import Global from '../../global_helpers/global.helpers';


class PedidosClienteHelper {
    pcQuery: PedidosClienteQuery;
    Error: Error;
    redis_client:any;
    token_expiration:any;
    clave_temporal_expiracion:any;
    ttl:any;
    Global: any;

    constructor() {
        this.pcQuery = new PedidosClienteQuery();
        this.Error = new Error();
        this.redis_client = new Redis().redis_client;
        this.token_expiration = 60 * 60; //(1 hora (el valor es en segundos))
        this.clave_temporal_expiracion = 60 * 3;//3 minuto;
        this.ttl = promisify(this.redis_client.ttl).bind(this.redis_client);
        this.Global = new Global();
    }

    async listarCotizaciones(empresaId: string,bodegaId: string, fechaInicial:string, fechaFinal:string, terminoBusqueda: string, tipoBusqueda: number,pagina:number, estadoCotizacion?:number){
        const result = await this.pcQuery.listarCotizaciones(empresaId, bodegaId, fechaInicial, fechaFinal, terminoBusqueda, tipoBusqueda, pagina, estadoCotizacion)
        .then(resultado =>{
            return resultado;
        }).catch(err => {
            throw {error:true, payload:err};
        })
        return result;
    }

    async generadoEnCosmitet(numeroCotizacion:string|number){
        const result = await this.pcQuery.generadoEnCosmitet(numeroCotizacion);
        if(result.error) throw result;
        result.payload = result.payload.length > 0 ? true : false;
        return result;
    }


    async listarBodegasPedidos(obj:any){
        const result = await this.pcQuery.listarBodegasPedidos(obj);
        if(result.error) throw result;
        if(result.payload.length <= 0) throw {error:true,  msg: 'No hay bodegas parametrizadas'}
        return result;
    }

    async listarProductosClientes(empresaId:string, centroUtilidadId:string, bodegaId:string, contratoClienteId:string, tipoProducto:string,tipoPedido: string,tipoBusqueda:string, tipoFiltro:string, terminoBusqueda:string, filtroAvanzado: any, pagina:string|number, numeroCotizacion?:string|number){
        let generadoEnOtraBodega: boolean = false;
        let productos = [];

        if(numeroCotizacion){
            const generadoCosmitet = await this.generadoEnCosmitet(numeroCotizacion);
            if(generadoCosmitet.error) throw generadoCosmitet;
            generadoEnOtraBodega = generadoCosmitet.payload;
        }

        let bodegasPedidos = await this.listarBodegasPedidos({sw_modulo: '1'});
        if(bodegasPedidos.error) throw bodegasPedidos;
        bodegasPedidos = bodegasPedidos.payload;

        if(tipoPedido === '0' || generadoEnOtraBodega){
            bodegasPedidos = [];
            bodegasPedidos [0] = {
                empresa_id: empresaId,
                centro_utilidad_id: centroUtilidadId,
                bodega_id: bodegaId,
                orden: 1
            };

        }

        let reponse = bodegasPedidos.map(async bodega => {
            //const response = await this.pcQuery.listarProductosClientes(empresaId, centroUtilidadId, bodegaId, contratoClienteId, tipoProducto, tipoPedido, tipoBusqueda, tipoFiltro, terminoBusqueda, filtroAvanzado, pagina, bodega);
            return await this.pcQuery.listarProductosClientes(empresaId, centroUtilidadId, bodegaId, contratoClienteId, tipoProducto, tipoPedido, tipoBusqueda, tipoFiltro, terminoBusqueda, filtroAvanzado, pagina, bodega);
        });

        console.log('response **************************************************************************************************', reponse);

        return Promise.all(reponse).then(async proms => {
            await proms.forEach((resultado) => {
                if(!resultado.error)
                    productos = [...productos, ...resultado.payload];
            })
            console.log(' ************', productos[0]);
            return {error: false, payload: productos}
          }).catch(err => {
                throw 'error' in err ? err : {error:  true, payload: err};
          });



    }

}

export default PedidosClienteHelper;
