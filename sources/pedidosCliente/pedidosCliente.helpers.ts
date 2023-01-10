import PedidosClienteQuery from './pedidosCliente.query';
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { promisify } = require('util');
import Global from '../../global_helpers/global.helpers';


class PedidosClienteHelper {
  PedidosClienteQuery: PedidosClienteQuery;
  Error: Error;
  redis_client:any;
  token_expiration:any;
  clave_temporal_expiracion:any;
  ttl:any;
  Global: any;

  constructor() {
    this.PedidosClienteQuery = new PedidosClienteQuery();
    this.Error = new Error();
    this.redis_client = new Redis().redis_client;
    this.token_expiration = 60 * 60; //(1 hora (el valor es en segundos))
    this.clave_temporal_expiracion = 60 * 3;//3 minuto;
    this.ttl = promisify(this.redis_client.ttl).bind(this.redis_client);
    this.Global = new Global();
  }

  async listarCotizaciones(empresaId: string,bodegaId: string, fechaInicial:string, fechaFinal:string, terminoBusqueda: string, tipoBusqueda: number,pagina:number, estadoCotizacion?:number){
      console.log('ttl ==============================================================>', this.ttl);
    const result = await this.PedidosClienteQuery.listarCotizaciones(empresaId, bodegaId, fechaInicial, fechaFinal, terminoBusqueda, tipoBusqueda, pagina, estadoCotizacion)
    .then(resultado =>{
        return resultado;
    }).catch(err => {
        throw {error:true, payload:err};
    })
    return result;
  }

}

export default PedidosClienteHelper;
