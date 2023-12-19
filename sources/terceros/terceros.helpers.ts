import TercerosQuery from './terceros.query';
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import Global from '../../global_helpers/global.helpers';


class TercerosHelper {
  tsQry: TercerosQuery;
  Error: Error;
  redis_client:any;
  token_expiration:any;
  clave_temporal_expiracion:any;
  ttl:any;
  Global: any;

  constructor() {
    this.tsQry = new TercerosQuery();
    this.Error = new Error();
    this.Global = new Global();
  }

  async listaClientes(empresaId: string, terminoBusqueda: string){
    const result = await this.tsQry.listaClientes(empresaId, terminoBusqueda)
    .then(resultado =>{
      return resultado;
    }).catch(err => {
      throw {error:true, payload:err};
    })
    return result;
  }

  async listarVendedores(){
    const result = await this.tsQry.listarVendedores()
    .then(resultado =>{
      return resultado;
    }).catch(err => {
      throw {error:true, payload:err};
    })
    return result;
  }

  async obtenerClientePorId(tipoIdTercero:string, terceroId:string, empresaId = ''){
    const result = await this.tsQry.obtenerClientePorId(tipoIdTercero, terceroId, empresaId);
    if(result.error) throw result;
    return result;
  }


  async listarLaboratorios(){
    const result = await this.tsQry.listarLaboratorios()
    return result;
  }

}

export default TercerosHelper;
