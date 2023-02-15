import ActasTecnicaQuery from './actasTecnicas.query';
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import { promisify } from 'util';
import Global from '../../global_helpers/global.helpers';


class ActasTecnicasHelper {
    ActasTecnicaQuery: ActasTecnicaQuery;
  Error: Error;
  redis_client:any;
  token_expiration:any;
  clave_temporal_expiracion:any;
  ttl:any;
  Global: any;

  constructor() {
    this.ActasTecnicaQuery = new ActasTecnicaQuery();
    this.Error = new Error();
    this.redis_client = new Redis().redis_client;
    this.token_expiration = 60 * 60; //(1 hora (el valor es en segundos))
    this.clave_temporal_expiracion = 60 * 3;//3 minuto;
    this.ttl = promisify(this.redis_client.ttl).bind(this.redis_client);
    this.Global = new Global();
  }

  async listarProveedores(obj: any){
    console.log("listarProveedores helpers ----------------->>>> ", obj);
    
  const resultado = await this.ActasTecnicaQuery.listarProveedores(obj)
  .then(resultado => {
    if(resultado.rows.length > 0){
      return {error:false, payload:resultado};
    }else{
      throw "Error al obtener las detalle de las actas tecnicas.";
    }
  })
  .catch(err => {
    return {error:true, payload:err};
  })
  return resultado;
}

  async obtenerRegistrosRecepcion(fechaInicial: String, fechaFinal: String, filtro: String){
    
    const resultado = await this.ActasTecnicaQuery.obtenerRegistrosRecepcion(fechaInicial, fechaFinal, filtro)
    .then(resultado =>{
      if(resultado.rows.length > 0){
        return {error:false, payload:resultado.rows};
      }else{
        throw "Error al obtener los centros de utilidad por empresa";
      }
    })
    .catch(err => {
      return {error:true, payload:err};
    })
    return resultado;
  }
  
  async listarActasTecnicas(obj: any){
      console.log("actasTecnicas helpers ----------------->>>> ",obj);
      
    const resultado = await this.ActasTecnicaQuery.listarActasTecnicas(obj)
    .then(resultado => {
      if(resultado.rows.length > 0){
        return {error:false, payload:resultado};
      }else{
        throw "Error al obtener las actas tecnicas.";
      }
    })
    .catch(err => {
      return {error:true, payload:err};
    })
    return resultado;
  }
  
  
  async listarDetalleOrden(obj: any){
      console.log("listarDetalleOrden helpers ----------------->>>> ", obj);
      
    const resultado = await this.ActasTecnicaQuery.listarDetalleOrden(obj)
    .then(resultado => {
      if(resultado.rows.length > 0){
        return {error:false, payload:resultado};
      }else{
        throw "Error al obtener las detalle de las actas tecnicas.";
      }
    })
    .catch(err => {
      return {error:true, payload:err};
    })
    return resultado;
  }

  async listarProducto(obj: any) {
    console.log("listarProducto helpers ----------------->>>>");

    const resultado = await this.ActasTecnicaQuery.listarProducto(obj)
      .then(resultado => {
        if (resultado.rows != undefined && resultado.rows.length > 0) {
          return { error: false, payload: resultado };
        } else {
          throw "Error al obtener las actas tecnicas.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      })
    return resultado;
  }

  async guardarActa(obj: any) {

    const resultado = await this.ActasTecnicaQuery.guardarActa(obj)
      .then(resultado => {
        console.log("resultado en guardarActa >>  ", resultado);
        console.log("resultado en guardarActa >>  ", resultado.rowCount);
        
        if (resultado.rows != undefined && (resultado.rows > 0 || resultado.rowCount> 0)) {
          return  resultado.rows[0];
        } else {
          throw "Error al guardar la acta tecnica.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      })
    return resultado;
  }


  async evalucacionVisual(obj: any) {

    const resultado = await this.ActasTecnicaQuery.evalucacionVisual(obj)
      .then(resultado => {
        console.log("resultado en evalucacionVisual >>  ", resultado);
        
        if (resultado.rows != undefined && resultado.rows > 0) {
          return { error: false, payload: resultado };
        } else {
          throw "Error al guardar la evaluacion visual.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      })
    return resultado;
  }
  async getProductoActaTecnica(obj: any) {

    const resultado = await this.ActasTecnicaQuery.getProductoActaTecnica(obj)
      .then(resultado => {
        console.log("resultado en getProductoActaTecnica >>  ", resultado.rows[0]);
        
        if (resultado.rows != undefined && resultado.rows.length > 0) {
          return { error: false, payload: resultado };
        } else {
          throw "Error al obtener el detalle del acta tecnica para imprimir.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      })
    return resultado;
  }

}

export default ActasTecnicasHelper;