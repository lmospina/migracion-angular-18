import TestQuery from './test.query';
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
const { promisify } = require('util');
import Global from '../../global_helpers/global.helpers';


class OrdenesComprasHelper {
  TestQuery: TestQuery;
  Error: Error;
  redis_client:any;
  token_expiration:any;
  clave_temporal_expiracion:any;
  ttl:any;
  Global: any;

  constructor() {
    this.TestQuery = new TestQuery();
    this.Error = new Error();
    this.redis_client = new Redis().redis_client;
    this.token_expiration = 60 * 60; //(1 hora (el valor es en segundos))
    this.clave_temporal_expiracion = 60 * 3;//3 minuto;
    this.ttl = promisify(this.redis_client.ttl).bind(this.redis_client);
    this.Global = new Global();
  }

  async listarFacturas(obj: any){
    const result = await this.TestQuery.listarFacturas(obj)
    .then(resultado =>{
      return resultado;
    }).catch(err => {
      throw {error:true, payload:err};
    })
    return result;
  }

}

export default OrdenesComprasHelper;