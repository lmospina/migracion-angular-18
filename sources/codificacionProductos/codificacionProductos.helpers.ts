// import TestQuery from './test.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import CPQuery from './codificacionProductos.query'


class OrdenesComprasHelper {
  CPQuery: CPQuery
  Error: Error;
  Global: any;
  

  constructor() {
    // this.TestQuery = new TestQuery();
    this.CPQuery = new CPQuery();
    this.Error = new Error();
    this.Global = new Global();
  }

  // async listarFacturas(obj: any){
  //   const result = await this.TestQuery.listarFacturas(obj)
  //   .then(resultado =>{
  //     return resultado;
  //   }).catch(err => {
  //     throw {error:true, payload:err};
  //   })
  //   return result;
  // }

  async listaProductosCreadosBuscados(obj:any){
    const result = await this.CPQuery.listaProductosCreadosBuscados(obj);
    if(result.error) throw result;
    if(result.payload.length <= 0) throw {error:true,  msg: 'No hay productos'}
    return result;
  }

}

export default OrdenesComprasHelper;