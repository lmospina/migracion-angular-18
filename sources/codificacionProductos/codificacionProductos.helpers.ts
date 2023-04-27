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
    const result = await this.CPQuery.principalListaProductosCreadosBuscados(obj);
    if(result.error) throw result;
    if(result.payload.length <= 0) throw {error:true,  msg: 'No hay productos'}
    return result;
  }

  async listarGrupos(){
    const result = await this.CPQuery.listarGrupos();
    if(result.error) throw result;
    if(result.payload.length <= 0) throw {error:true,  msg: 'No hay grupos existentes'}
    return result;
  }  

  async listarPerfilTerapeutico(){
    const result = await this.CPQuery.listarPerfilTerapeutico();
    if(result.error) throw result;
    if(result.payload.length <= 0) throw {error:true,  msg: 'No hay perfiles terapeuticos existentes'}
    return result;
  }

  async listarLogsProductos(obj:any){
    const result = await this.CPQuery.listarLogsProductos(obj);
    if(result.error) throw result;
    if(result.payload.length <= 0) throw {error:true,  msg: 'No hay perfiles terapeuticos existentes'}
    return result;
  }

  async listarPaises(){
    const result = await this.CPQuery.listarPaises();
    if(result.error) throw result;
    if(result.payload.length <= 0) throw {error:true,  msg: 'No hay Paises existentes'}
    return result;
  }

  async listarFabricante(){
    const result = await this.CPQuery.listarFabricante();
    if(result.error) throw result;
    if(result.payload.length <= 0) throw {error:true,  msg: 'No hay Fabricantes existentes'}
    return result;
  }  

  async insertGrupo(obj){
    const resultado = await this.CPQuery.insertGrupo(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async insertLaboratorio(obj){
    const resultado = await this.CPQuery.insertLaboratorio(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async insertSubclaseMolecula(obj){
    const resultado = await this.CPQuery.insertSubclaseMolecula(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async insertSubclaseInsumo(obj){
    const resultado = await this.CPQuery.insertSubclaseInsumo(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      throw {error:true, payload:err};
    })
    return resultado;
  }

  async listarLaboratoriosClase(obj){
    const result = await this.CPQuery.listarLaboratoriosClase(obj);
    if(result.error) throw result;
    if(result.payload.length <= 0) throw {error:true,  msg: 'No se logra encontrar laboratorios'}
    return result;
  }

  async listarMoleculaSubclase(obj){
    const result = await this.CPQuery.listarMoleculaSubclase(obj);
    if(result.error) throw result;
    if(result.payload.length <= 0) throw {error:true,  msg: 'No se logra encontrar moleculas'}
    return result;
  }

  async listarInsumosSubclase(obj){
    const result = await this.CPQuery.listarInsumosSubclase(obj);
    if(result.error) throw result;
    if(result.payload.length <= 0) throw {error:true,  msg: 'No se logra encontrar insumos'}
    return result;
  }

  async actualizaSubcalseMolecula(obj){
    const result = await this.CPQuery.actualizaSubcalseMolecula(obj);
    if(result.error) throw {error:true,  msg: 'No se logra actualizar la molecula'}
    return result;
  }

  async actualizaSubcalseInsumos(obj){
    const result = await this.CPQuery.actualizaSubcalseInsumos(obj);
    if(result.error) throw {error:true,  msg: 'No se logra actualizar el insumo'}
    return result;
  }

  async actualizaClaseLaboratorio(obj){
    const result = await this.CPQuery.actualizaClaseLaboratorio(obj);
    console.log("actualizaClaseLaboratorio ----------------- ", result);
    
    if(result.error) throw {error:true,  msg: 'No se logra actualizar la Laboratorio'}
    return result;
  }

  async actualizaEstadoSubclase(obj){
    const result = await this.CPQuery.actualizaEstadoSubclase(obj);
    if(result.error) throw {error:true,  msg: 'No se logra actualizar el estado'}
    return result;
  }

  async actualizaEstadoLaboratorio(obj){
    const result = await this.CPQuery.actualizaEstadoLaboratorio(obj);
    if(result.error) throw {error:true,  msg: 'No se logra actualizar el estado de laboratorio'}
    return result;
  }

}

export default OrdenesComprasHelper;