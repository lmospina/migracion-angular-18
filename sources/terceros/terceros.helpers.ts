import TercerosQuery from './terceros.query';
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import Global from '../../global_helpers/global.helpers';


class OrdenesComprasHelper {
  TercerosQuery: TercerosQuery;
  Error: Error;
  redis_client:any;
  token_expiration:any;
  clave_temporal_expiracion:any;
  ttl:any;
  Global: any;

  constructor() {
    this.TercerosQuery = new TercerosQuery();
    this.Error = new Error();
    this.Global = new Global();
  }

  async listaClientes(empresaId: string, terminoBusqueda: string){
    const result = await this.TercerosQuery.listaClientes(empresaId, terminoBusqueda)
    .then(resultado =>{
      return resultado;
    }).catch(err => {
      throw {error:true, payload:err};
    })
    return result;
  }

  async listarVendedores(){
    const result = await this.TercerosQuery.listarVendedores()
    .then(resultado =>{
      return resultado;
    }).catch(err => {
      throw {error:true, payload:err};
    })
    return result;
  }

  async obtenterClientePorId(tipo_id_tercero:string, tercero_id:string){
    const result = await this.TercerosQuery.obtenterClientePorId(tipo_id_tercero, tercero_id)
    .then(resultado =>{
      return resultado;
    }).catch(err => {
      throw {error:true, payload:err};
    })
    return result;
  }


  async listarLaboratorios(){
    const result = await this.TercerosQuery.listarLaboratorios()
    .then(resultado =>{
      return resultado;
    }).catch(err => {
      throw {error:true, payload:err};
    })
    return result;
  }

}

export default OrdenesComprasHelper;
