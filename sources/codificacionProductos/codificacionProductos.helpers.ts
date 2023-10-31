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
  //     return {error:true, msg:err};
  //   })
  //   return result;
  // }

  async checkRawInsert(result:any, cero:string, value = null, dos = null, trx = null){
    console.log('checkRawInsert', result);
    if(result.error) {
        if(trx){ if(!trx.isCompleted()) trx.rollback(); }
        throw result;
    }
    let rowCount = typeof result.payload == 'number' ? result.payload : result.payload.rowCount;
    let payload = typeof result.payload == 'number' ? result.payload : result.payload.rows;
    if(rowCount < 1)
        if(trx) { trx.rollback(); throw  {msg: cero} } else throw {msg: cero};
    if(dos)
        if(rowCount > 1)
            if(trx) { trx.rollback(); throw  {msg: dos} } else throw {msg: dos};
    return {error: false, payload: value ? payload[0][value] : payload};
}

  async listaProductosCreadosBuscados(obj:any){
    const result = await this.CPQuery.principalListaProductosCreadosBuscados(obj)
    if (result?.error) {
      return result;
    }
    
    if (result?.payload.length <= 0) {
      return { error: true, msg: 'No hay productos', newToken: '' };
    }
    
    return result;
  }
  
  async listarGrupos(){
    const result = await this.CPQuery.listarGrupos();
    if (result && result.error) {
      return result;
    }
    if ( result && result.payload.length <= 0) {
      return { error: true, msg: 'No hay grupos existentes' };
    }
    return result;
  }  

  async listarUnidadMedida(){
    const result = await this.CPQuery.listarUnidadMedida();
    if(result.error) {result};
    if(result.payload.length <= 0) { return {error:true,  msg: 'No hay unidades de medida'}}
    return result;
  }  

  async listarPresentacionComerc(){
    const result = await this.CPQuery.listarPresentacionComerc();
    if(result.error) {result};
    if(result.payload.length <= 0) { return {error:true,  msg: 'No hay presentaciones comerciales'}}
    return result;
  }  

  async listarClases(obj:any){
    const result = await this.CPQuery.listarClases(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg: 'No hay clases existentes'};
    })
    return result;
  }  

  async listarSubClases(obj:any){
    const result = await this.CPQuery.listarSubClases(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return result;
  }  

  async listarConsecutivoProducto(obj:any){
    const result = await this.CPQuery.listarConsecutivoProducto(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return result;
  }

  async validarFabricante(obj:any){
    const result = await this.CPQuery.validarFabricante(obj)
    if(result.error) {result};
    if(result.payload.length > 0) {return {error:true,  msg: 'Ya existe un fabricante con el nombre '+obj.nombreLab}};
    return result;
  }

  async listarIdFabricante(obj:any){
    const result = await this.CPQuery.listarIdFabricante()
    if(result.error) {result};
    if(result.payload.length <= 0) {return {error:true,  msg: 'No se logra obtener el nuevo id para fabricante'}};
    return result;
  }

  async listarUnidadDosificacion(obj:any){
    const result = await this.CPQuery.listarUnidadDosificacion()
    if(result.error) {result};
    if(result.payload.length <= 0) {return {error:true,  msg: 'No se logra obtener unidades de dosificacion'}};
    return result;
  }

  async listaTiposRiesgos(obj:any){
    const result = await this.CPQuery.listaTiposRiesgos(obj)
    if(result.error) {result};
    if(result.payload.length <= 0) {return {error:true,  msg: 'No se logra obtener los tipos de riesgos'}};
    return result;
  }

  async insertFabricante(obj:any){
    const result = await this.CPQuery.insertFabricante(obj)
    // if(result.error) {result};
    // if(result.payload.length <= 0) {return {error:true,  msg: 'No se logra insertar Fabricante'}};
    // return result;
    return this.checkRawInsert(result, 'No se logro insertar el fabricante '+obj.descripcion);
  }

  async insertFactorConversional(obj:any){
    const result = await this.CPQuery.insertFactorConversional(obj)
    if (result?.error) {
      return result;
    }
    if (result?.payload.length <= 0) {
      return result
    }else if(result?.payload.length > 0){
      const result2 = await this.CPQuery.updateFactorConversional(obj)
      return result2
    }
    // return result;
    // return this.checkRawInsert(result, 'No se logro insertar el fabricante '+obj.descripcion);
  }

  async eliminarFactorCon(obj:any){
    const result = await this.CPQuery.eliminarFactorCon(obj)
    return this.checkRawInsert(result, 'No se logro eliminar factor conversional');
  }

  async listarTitularInvima(){
    const result = await this.CPQuery.listarTitularInvima()
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return result;
  }  

  async listarTipoProducto(){
    const result = await this.CPQuery.listarTipoProducto()
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return result;
  }  

  async listarTratamientosEspci(){
    const result = await this.CPQuery.listarTratamientosEspci()
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return result;
  }  

  async listarEstadoInvima(){
    const result = await this.CPQuery.listarEstadoInvima()
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return result;
  }  

  async listarCUNSCP(obj:any){
    const result = await this.CPQuery.listarCUNSCP(obj)
    .then(resultado =>{
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return result;
  }  

  async listarPrincipiosActivos(){
    const result = await this.CPQuery.listarPrincipiosActivos()
    if(result.error) {result};
    if(result.payload.length <= 0) { return {error:true,  msg: 'No hay principios activos'}}
    return result;
  }  

  async listarViasAdministracion(obj:any){
    const result = await this.CPQuery.listarViasAdministracion(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return result;
  }  

  async listarPerfilTerapeutico(){
    const result = await this.CPQuery.listarPerfilTerapeutico();
    if(result.error) {result};
    if(result.payload.length <= 0) { return {error:true,  msg: 'No hay perfiles terapeuticos existentes'}}
    return result;
  }

  async listarLogsProductos(obj:any){
    const result = await this.CPQuery.listarLogsProductos(obj);
    if(result.error) {result};
    if(result.payload.length <= 0) { return {error:true,  msg: 'No hay logs existentes para este codigo producto '+ obj.codigo_producto}}
    return result;
  }

  async listarGruposClasificacion(obj:any){
    const result = await this.CPQuery.listarGruposClasificacion(obj);
    if(result.error) {result};
    if(result.payload.length <= 0) { return {error:true,  msg: 'No hay grupos existentes'}}
    return result;
  }

  async listarPaises(){
    const result = await this.CPQuery.listarPaises();
    if(result.error) {result};
    if(result.payload.length <= 0) { return {error:true,  msg: 'No hay Paises existentes'}}
    return result;
  }

  async listarFabricante(){
    const result = await this.CPQuery.listarFabricante();
    if(result.error) {result};
    if(result.payload.length <= 0) { return {error:true,  msg: 'No hay Fabricantes existentes'}}
    return result;
  }  

  async insertGrupo(obj){
    const resultado = await this.CPQuery.insertGrupo(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return resultado;
  }

  async validaGrupo(obj){
    const result = await this.CPQuery.validaGrupo(obj);
    if(result.error) {result};
    if(result.payload.length > 0) { return {error:true,  msg: 'El id grupo ya existe'}}
    return result;
  }

  async insertLaboratorio(obj){
    const resultado = await this.CPQuery.insertLaboratorio(obj)    
    .then(resultado =>{            
      console.log("helpers insertLaboratorio ---------------------- ", resultado);
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return resultado;

    // if(resultado.error) {return resultado};
    // if(resultado.payload.rowCount <= 0) {return {msg: 'No se pudo insertar el laboratorio'} };
  }

  async insertSubclaseMolecula(obj){
    const resultado = await this.CPQuery.insertSubclaseMolecula(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return resultado;
    // if(resultado.error) {return {msg: resultado}};
    // if(resultado.payload.rowCount <= 0) {return {msg: resultado.msg} };
  }

  async insertSubclaseInsumo(obj){
    const resultado = await this.CPQuery.insertSubclaseInsumo(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return resultado;
  }

  async listarLaboratoriosClase(obj){
    const result = await this.CPQuery.listarLaboratoriosClase(obj);
    if(result.error) {result};
    if(result.payload.length <= 0) { return {error:true,  msg: 'No se logra encontrar laboratorios'}}
    return result;
  }

  async validaLaboratorio(obj){
    const result = await this.CPQuery.validaLaboratorio(obj);
    if(result.error) {result};
    if(result.payload.length > 0) { return {error:true,  msg: 'El id del laboratorio ya existe '}}
    return result;
  }

  async validaSubClaseMolecula(obj){
    const result = await this.CPQuery.validaSubClaseMolecula(obj);
    if(result.error) {result};
    if(result.payload.length > 0) { return {error:true,  msg: 'El codigo de subclase ya existe '}}
    return result;
  }

  async listarMoleculaSubclase(obj){
    const result = await this.CPQuery.listarMoleculaSubclase(obj);
    if(result.error) {result};
    if(result.payload.length <= 0) { return {error:true,  msg: 'No se logra encontrar moleculas'}}
    return result;
  }

  async listarInsumosSubclase(obj){
    const result = await this.CPQuery.listarInsumosSubclase(obj);
    if(result.error) {result};
    if(result.payload.length <= 0) { return {error:true,  msg: 'No se logra encontrar insumos'}}
    return result;
  }

  async actualizaSubcalseMolecula(obj){
    // const result = await this.CPQuery.actualizaSubcalseMolecula(obj);
    // if(result.error) throw {error:true,  msg: 'No se logra actualizar la molecula'}
    // return result;
    const resultado = await this.CPQuery.actualizaSubcalseMolecula(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return resultado;
  }

  async actualizaSubcalseInsumos(obj){
    // const result = await this.CPQuery.actualizaSubcalseInsumos(obj);
    // if(result.error) throw {error:true,  msg: 'No se logra actualizar el insumo'}
    // return result;
    const resultado = await this.CPQuery.actualizaSubcalseInsumos(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return resultado;    
  }

  async actualizaClaseLaboratorio(obj){
    // const result = await this.CPQuery.actualizaClaseLaboratorio(obj);
    // if(result.error) throw {error:true,  msg: 'No se logra actualizar la Laboratorio'}
    // return result;
    const resultado = await this.CPQuery.actualizaClaseLaboratorio(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return resultado;
  }

  async actualizaEstadoSubclase(obj){
    // const result = await this.CPQuery.actualizaEstadoSubclase(obj);
    // if(result.error) throw {error:true,  msg: 'No se logra actualizar el estado'}
    // return result;
    const resultado = await this.CPQuery.actualizaEstadoSubclase(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return resultado;
  }

  async actualizaEstadoLaboratorio(obj){
    // const result = await this.CPQuery.actualizaEstadoLaboratorio(obj);
    // if(result.error) throw {error:true,  msg: 'No se logra actualizar el estado de laboratorio'}
    // return result;
    const resultado = await this.CPQuery.actualizaEstadoLaboratorio(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return resultado;
  }

  async actualizaGrupo(obj){
    const resultado = await this.CPQuery.actualizaGrupo(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return resultado;
  }

  async actulizaEstadoProducto(obj, transaction = null){
    let trx;
    if(transaction)
      trx = transaction;
    else
      trx = await this.CPQuery.knex.transaction();

    const resultado = await this.CPQuery.actulizaEstadoProducto(obj)
    if(resultado.error) {trx.rollback(); return resultado };
    if(resultado.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo actualizar el estado del producto'} };

    trx.commit();
    return {error: false, payload: {codProducto: obj.codProducto}};
  }

  async eliminarGrupo(obj){
    const resultado = await this.CPQuery.eliminarGrupo(obj)
    .then(resultado =>{            
      return resultado
    })
    .catch(err => {
      return {error:true, msg:err};
    })
    return resultado;
  }

  /**
 * Realiza validaciones y operaciones de inserción para un objeto insumo.
 * @param {any} obj - Objeto insumo a insertar.
 * @param {Object} [transaction=null] - Objeto de transacción opcional proporcionado por el cliente.
 * @returns {Promise<Object>} - Promesa que se resuelve en un objeto que indica el resultado de la operación.
 */
  async validacionesInsertInsumo(obj:any, transaction = null){
    let trx;
    if(transaction)
      trx = transaction;
    else
      trx = await this.CPQuery.knex.transaction();

      let validaAsignaClase = await this.CPQuery.validaAsignaClase(obj)
      if (validaAsignaClase.error) {
        let validaAsignaSubClase = await this.CPQuery.validaAsignaSubclase(obj)
        if (validaAsignaSubClase.error) {
          return validaAsignaSubClase
        }else{
          if (validaAsignaSubClase.payload.length <= 0) {
            let asignarSubclaseClase = await this.CPQuery.asignarSubclaseClase(obj, trx)
            if(asignarSubclaseClase.error) {trx.rollback(); return asignarSubclaseClase };
            if(asignarSubclaseClase.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo asignar la subclase a la clase'} };

            let insertInsumo = await this.CPQuery.insertInsumo(obj, trx)
            if(insertInsumo.error) {trx.rollback(); return insertInsumo };
            if(insertInsumo.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto'} };
            if(!transaction)
            trx.commit();
            return {error: false, payload: {codProducto: obj.codProducto}};          
          }else{
            let insertInsumo = await this.CPQuery.insertInsumo(obj, trx)
            if(insertInsumo.error) {trx.rollback(); return insertInsumo };
            if(insertInsumo.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto'} };
            if(!transaction)
            trx.commit();
            return {error: false, payload: {codProducto: obj.codProducto}};
          }
        }
      }else{
        if (validaAsignaClase.payload.length <= 0) {
          let asignarClaseGrupo = await this.CPQuery.asignarClaseGrupo(obj, trx)
          if(asignarClaseGrupo.error) { trx.rollback(); return asignarClaseGrupo };
          if(asignarClaseGrupo.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo asignar la clase al grupo'} };

          let validaAsignaSubClase = await this.CPQuery.validaAsignaSubclase(obj)
          if (validaAsignaSubClase.error) {
            return validaAsignaSubClase
          }else{
            if (validaAsignaSubClase.payload.length <= 0) {
              let asignarSubclaseClase = await this.CPQuery.asignarSubclaseClase(obj, trx)
              if(asignarSubclaseClase.error) {trx.rollback(); return asignarSubclaseClase };
              if(asignarSubclaseClase.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo asignar la subclase a la clase'} };

              let insertInsumo = await this.CPQuery.insertInsumo(obj, trx)
              if(insertInsumo.error) {trx.rollback(); return insertInsumo };
              if(insertInsumo.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto'} };
              if(!transaction)
              trx.commit();
              return {error: false, payload: {codProducto: obj.codProducto}};
            }else{
              let insertInsumo = await this.CPQuery.insertInsumo(obj, trx)
              if(insertInsumo.error) {trx.rollback(); return insertInsumo };
              if(insertInsumo.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto'} };
              if(!transaction)
              trx.commit();
              return {error: false, payload: {codProducto: obj.codProducto}};
            }            
          }
        }else{
          let validaAsignaSubClase = await this.CPQuery.validaAsignaSubclase(obj)
          if (validaAsignaSubClase.error) {
            return validaAsignaSubClase
          }else{
            if (validaAsignaSubClase.payload.length <= 0) {
              let asignarSubclaseClase = await this.CPQuery.asignarSubclaseClase(obj, trx)
              if(asignarSubclaseClase.error) {trx.rollback(); return asignarSubclaseClase };
              if(asignarSubclaseClase.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo asignar la subclase a la clase'} };

              let insertInsumo = await this.CPQuery.insertInsumo(obj, trx)
              if(insertInsumo.error) {trx.rollback(); return insertInsumo };
              if(insertInsumo.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto'} };
              if(!transaction)
              trx.commit();
              return {error: false, payload: {codProducto: obj.codProducto}};
            }else{
              let insertInsumo = await this.CPQuery.insertInsumo(obj, trx)
              if(insertInsumo.error) {trx.rollback(); return insertInsumo };
              if(insertInsumo.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto'} };
              if(!transaction)
              trx.commit();
              return {error: false, payload: {codProducto: obj.codProducto}};
            }            
          }
        }
      }   
  }

  async actualizaInsumo(obj:any,transaction = null ){
    let trx;
    if (transaction)
      trx = transaction;
    else
      trx = await this.CPQuery.knex.transaction();

    // Insertar auditoría de insumo original
    let insertAuditoria1 = await this.CPQuery.insertAuditoria(obj, 'Original');

    let validaAsignaClase = await this.CPQuery.validaAsignaClase(obj);
    if (validaAsignaClase.error) {
      // Validación de asignación de subclase si no se pudo asignar la clase
      let validaAsignaSubClase = await this.CPQuery.validaAsignaSubclase(obj);
      if (validaAsignaSubClase.error) {
        return validaAsignaSubClase; // Devuelve el resultado de la validación de subclase si hay un error
      } else {
        if (validaAsignaSubClase.payload.length <= 0) {
          let asignarSubclaseClase = await this.CPQuery.asignarSubclaseClase(obj, trx);
          if (asignarSubclaseClase.error) {trx.rollback();return asignarSubclaseClase; }
          if (asignarSubclaseClase.payload.rowCount <= 0) {trx.rollback();return { msg: 'No se pudo asignar la subclase a la clase' }}
  
          // Actualizar el insumo
          let actualizaInsumo = await this.CPQuery.actualizaInsumo(obj, trx);
          if (actualizaInsumo.error) {trx.rollback(); return actualizaInsumo;}
          if (actualizaInsumo.payload.rowCount <= 0) {trx.rollback(); return { msg: 'No se pudo actualizar el producto insumo' };}

          trx.commit();

          let insertAuditoria2 = await this.CPQuery.insertAuditoria(obj, 'Modificado');
  
          if (!transaction)
              trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
            return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
        }else{
          // Actualizar el insumo
          let actualizaInsumo = await this.CPQuery.actualizaInsumo(obj, trx);
          if (actualizaInsumo.error) {trx.rollback(); return actualizaInsumo;}
          if (actualizaInsumo.payload.rowCount <= 0) {trx.rollback(); return { msg: 'No se pudo actualizar el producto insumo' };}

          trx.commit();

          let insertAuditoria2 = await this.CPQuery.insertAuditoria(obj, 'Modificado');  

          if (!transaction)
              trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
            return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
        }
      }
    }else{
      if (validaAsignaClase.payload.length <= 0) {
        // Asignación de clase al grupo
        let asignarClaseGrupo = await this.CPQuery.asignarClaseGrupo(obj, trx)
        if(asignarClaseGrupo.error) { trx.rollback(); return asignarClaseGrupo };
        if(asignarClaseGrupo.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo asignar la clase al grupo'} };
        
        let validaAsignaSubClase = await this.CPQuery.validaAsignaSubclase(obj);
        if (validaAsignaSubClase.error) {
          return validaAsignaSubClase; // Devuelve el resultado de la validación de subclase si hay un error
        } else {
          if (validaAsignaSubClase.payload.length <= 0) {
            let asignarSubclaseClase = await this.CPQuery.asignarSubclaseClase(obj, trx);
            if (asignarSubclaseClase.error) {trx.rollback();return asignarSubclaseClase; }
            if (asignarSubclaseClase.payload.rowCount <= 0) {trx.rollback();return { msg: 'No se pudo asignar la subclase a la clase' }}

            let actualizaProduc = await this.CPQuery.actualizaInsumo(obj, trx)
            if(actualizaProduc.error) {trx.rollback(); return actualizaProduc };
            if(actualizaProduc.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se puedo actulizar el producto'} };

            trx.commit();

            let insertAuditoria2 = await this.CPQuery.insertAuditoria(obj, 'Modificado');

            if (!transaction)
              trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
            return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
          }else{
            let actualizaProduc = await this.CPQuery.actualizaInsumo(obj, trx)
            if(actualizaProduc.error) {trx.rollback(); return actualizaProduc };
            if(actualizaProduc.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se puedo actulizar el producto'} };

            trx.commit();

            let insertAuditoria2 = await this.CPQuery.insertAuditoria(obj, 'Modificado');

            if (!transaction)
              trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
            return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
          }
        }
      }else{
        let validaAsignaSubClase = await this.CPQuery.validaAsignaSubclase(obj);
        if (validaAsignaSubClase.error) {
          return validaAsignaSubClase; // Devuelve el resultado de la validación de subclase si hay un error
        } else {
          if (validaAsignaSubClase.payload.length <= 0) {
            // Asignación de subclase a clase
            let asignarSubclaseClase = await this.CPQuery.asignarSubclaseClase(obj, trx);
            if (asignarSubclaseClase.error) {trx.rollback();return asignarSubclaseClase; }
            if (asignarSubclaseClase.payload.rowCount <= 0) {trx.rollback();return { msg: 'No se pudo asignar la subclase a la clase' };}

            let actualizaProduc = await this.CPQuery.actualizaInsumo(obj, trx)
            if(actualizaProduc.error) {trx.rollback(); return actualizaProduc };
            if(actualizaProduc.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se puedo actulizar el producto'} };
            
            trx.commit();

            let insertAuditoria2 = await this.CPQuery.insertAuditoria(obj, 'Modificado');

            if (!transaction)
              trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
            return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
          }else{
            let actualizaProduc = await this.CPQuery.actualizaInsumo(obj, trx)
            if(actualizaProduc.error) {trx.rollback(); return actualizaProduc };
            if(actualizaProduc.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se puedo actulizar el producto'} };

            trx.commit();            
            trx.commit();
            // let insertAuditoria2 = await this.CPQuery.insertAuditoria(obj, 'Modificado');

            setTimeout(async () => {
              let insertAuditoria2 = await this.CPQuery.insertAuditoria(obj, 'Modificado');
              // Aquí puedes continuar con el resto del código después de insertAuditoria2
            }, 1000);

            if (!transaction)
              trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
            return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
          }
        }
      }
    }
  }


  async validacionesInsertMedicamento(obj:any,transaction = null ){
    let trx;
    if (transaction)
      trx = transaction;
    else
      trx = await this.CPQuery.knex.transaction();

    // Validación de asignación de clase
    let validaAsignaClase = await this.CPQuery.validaAsignaClase(obj);
    if (validaAsignaClase.error) {
      // Validación de asignación de subclase si no se pudo asignar la clase
      let validaAsignaSubClase = await this.CPQuery.validaAsignaSubclase(obj);
      if (validaAsignaSubClase.error) {
        return validaAsignaSubClase; // Devuelve el resultado de la validación de subclase si hay un error
      } else {
        if (validaAsignaSubClase.payload.length <= 0) {
          // Asignación de subclase a clase
          let asignarSubclaseClase = await this.CPQuery.asignarSubclaseClase(obj, trx);
          if (asignarSubclaseClase.error) {trx.rollback();return asignarSubclaseClase; }
          if (asignarSubclaseClase.payload.rowCount <= 0) {trx.rollback();return { msg: 'No se pudo asignar la subclase a la clase' };}

          let insertMedicamentoPro = await this.CPQuery.insertMedicamentoPro(obj, trx)
          if(insertMedicamentoPro.error) {trx.rollback(); return insertMedicamentoPro };
          if(insertMedicamentoPro.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto'} };

          let insertMedicamento = await this.CPQuery.insertMedicamento(obj, trx)
          if(insertMedicamento.error) {trx.rollback(); return insertMedicamento };
          if(insertMedicamento.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto en medicamentos'} };

          if (!transaction)
            trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
          return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
        } else {
          let insertMedicamentoPro = await this.CPQuery.insertMedicamentoPro(obj, trx)
          if(insertMedicamentoPro.error) {trx.rollback(); return insertMedicamentoPro };
          if(insertMedicamentoPro.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto'} };

          let insertMedicamento = await this.CPQuery.insertMedicamento(obj, trx)
          if(insertMedicamento.error) {trx.rollback(); return insertMedicamento };
          if(insertMedicamento.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto en medicamentos'} };

          if (!transaction)
            trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
          return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
        }
      }
    } else {
      if (validaAsignaClase.payload.length <= 0) {
        // Asignación de clase al grupo
        let asignarClaseGrupo = await this.CPQuery.asignarClaseGrupo(obj, trx)
        if(asignarClaseGrupo.error) { trx.rollback(); return asignarClaseGrupo };
        if(asignarClaseGrupo.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo asignar la clase al grupo'} };
        
        let validaAsignaSubClase = await this.CPQuery.validaAsignaSubclase(obj);
        if (validaAsignaSubClase.error) {
          return validaAsignaSubClase; // Devuelve el resultado de la validación de subclase si hay un error
        } else {
          if (validaAsignaSubClase.payload.length <= 0) {
            // Asignación de subclase a clase
            let asignarSubclaseClase = await this.CPQuery.asignarSubclaseClase(obj, trx);
            if (asignarSubclaseClase.error) {trx.rollback();return asignarSubclaseClase; }
            if (asignarSubclaseClase.payload.rowCount <= 0) {trx.rollback();return { msg: 'No se pudo asignar la subclase a la clase' }}

            let insertMedicamentoPro = await this.CPQuery.insertMedicamentoPro(obj, trx)
            if(insertMedicamentoPro.error) {trx.rollback(); return insertMedicamentoPro };
            if(insertMedicamentoPro.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto'} };

            let insertMedicamento = await this.CPQuery.insertMedicamento(obj, trx)
            if(insertMedicamento.error) {trx.rollback(); return insertMedicamento };
            if(insertMedicamento.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto en medicamentos'} };
            
            if (!transaction)
              trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
            return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
          } else {

            let insertMedicamentoPro = await this.CPQuery.insertMedicamentoPro(obj, trx)
            if(insertMedicamentoPro.error) {trx.rollback(); return insertMedicamentoPro };
            if(insertMedicamentoPro.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto'} };

            let insertMedicamento = await this.CPQuery.insertMedicamento(obj, trx)
            if(insertMedicamento.error) {trx.rollback(); return insertMedicamento };
            if(insertMedicamento.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto en medicamentos'} };

            if (!transaction)
              trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
            return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
          }            
        }
        
      } else {
        let validaAsignaSubClase = await this.CPQuery.validaAsignaSubclase(obj);
        if (validaAsignaSubClase.error) {
          return validaAsignaSubClase; // Devuelve el resultado de la validación de subclase si hay un error
        } else {
          if (validaAsignaSubClase.payload.length <= 0) {
            // Asignación de subclase a clase
            let asignarSubclaseClase = await this.CPQuery.asignarSubclaseClase(obj, trx);
            if (asignarSubclaseClase.error) {trx.rollback();return asignarSubclaseClase; }
            if (asignarSubclaseClase.payload.rowCount <= 0) {trx.rollback();return { msg: 'No se pudo asignar la subclase a la clase' };}

            let insertMedicamentoPro = await this.CPQuery.insertMedicamentoPro(obj, trx)
            if(insertMedicamentoPro.error) {trx.rollback(); return insertMedicamentoPro };
            if(insertMedicamentoPro.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto'} };

            let insertMedicamento = await this.CPQuery.insertMedicamento(obj, trx)
            if(insertMedicamento.error) {trx.rollback(); return insertMedicamento };
            if(insertMedicamento.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto en medicamentos'} };
            
            if (!transaction)
              trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
            return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
          } else {

            let insertMedicamentoPro = await this.CPQuery.insertMedicamentoPro(obj, trx)
            if(insertMedicamentoPro.error) {trx.rollback(); return insertMedicamentoPro };
            if(insertMedicamentoPro.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto'} };

            let insertMedicamento = await this.CPQuery.insertMedicamento(obj, trx)
            if(insertMedicamento.error) {trx.rollback(); return insertMedicamento };
            if(insertMedicamento.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo insertar el producto en medicamentos'} };

            if (!transaction)
              trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
            return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
          }            
        }
      }
    }   
  }

  async actualizaMedicamento(obj:any,transaction = null ){
    let trx;
    if(transaction)
      trx = transaction;
    else
      trx = await this.CPQuery.knex.transaction();

    let insertAuditoria1 = await this.CPQuery.insertAuditoriaMedicamento(obj, 'Original');
    let insertAuditoria11 = await this.CPQuery.insertAuditoria(obj, 'Original');

    let validaAsignaClase = await this.CPQuery.validaAsignaClase(obj);
    if (validaAsignaClase.error) {
      let validaAsignaSubClase = await this.CPQuery.validaAsignaSubclase(obj);
      if (validaAsignaSubClase.error) {
        return validaAsignaSubClase; // Devuelve el resultado de la validación de subclase si hay un error
      } else {
        if (validaAsignaSubClase.payload.length <= 0) {
          // Asignación de subclase a clase
          let asignarSubclaseClase = await this.CPQuery.asignarSubclaseClase(obj, trx);
          if (asignarSubclaseClase.error) {trx.rollback();return asignarSubclaseClase; }
          if (asignarSubclaseClase.payload.rowCount <= 0) {trx.rollback();return { msg: 'No se pudo asignar la subclase a la clase' }}

          let actualizaProduc = await this.CPQuery.actualizaInsumo(obj, trx)
          if(actualizaProduc.error) {trx.rollback(); return actualizaProduc };
          if(actualizaProduc.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se puedo actulizar el producto'} };

              trx.commit();

          await this.nivelesVias(obj)

          let insertAuditoria2 = await this.CPQuery.insertAuditoriaMedicamento(obj, 'Modificado');
          let insertAuditoria22 = await this.CPQuery.insertAuditoria(obj, 'Modificado');

          if (!transaction)
            trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
          return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
        }else{
          let actualizaProduc = await this.CPQuery.actualizaInsumo(obj, trx)
          if(actualizaProduc.error) {trx.rollback(); return actualizaProduc };
          if(actualizaProduc.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se puedo actulizar el producto'} };

              trx.commit();

          await this.nivelesVias(obj)

          let insertAuditoria2 = await this.CPQuery.insertAuditoriaMedicamento(obj, 'Modificado');
          let insertAuditoria22 = await this.CPQuery.insertAuditoria(obj, 'Modificado');

          if (!transaction)
            trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
          return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
        }
      }
    }else{
      if (validaAsignaClase.payload.length <= 0) {
        // Asignación de clase al grupo
        let asignarClaseGrupo = await this.CPQuery.asignarClaseGrupo(obj, trx)
        if(asignarClaseGrupo.error) { trx.rollback(); return asignarClaseGrupo };
        if(asignarClaseGrupo.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudo asignar la clase al grupo'} };
        
        let validaAsignaSubClase = await this.CPQuery.validaAsignaSubclase(obj);
        if (validaAsignaSubClase.error) {
          return validaAsignaSubClase; // Devuelve el resultado de la validación de subclase si hay un error
        } else {
          if (validaAsignaSubClase.payload.length <= 0) {
            let asignarSubclaseClase = await this.CPQuery.asignarSubclaseClase(obj, trx);
            if (asignarSubclaseClase.error) {trx.rollback();return asignarSubclaseClase; }
            if (asignarSubclaseClase.payload.rowCount <= 0) {trx.rollback();return { msg: 'No se pudo asignar la subclase a la clase' }}
 
            let actualizaProduc = await this.CPQuery.actualizaInsumo(obj, trx)
            if(actualizaProduc.error) {trx.rollback(); return actualizaProduc };
            if(actualizaProduc.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se puedo actulizar el producto'} };

              trx.commit();
  
            await this.nivelesVias(obj)

            let insertAuditoria2 = await this.CPQuery.insertAuditoriaMedicamento(obj, 'Modificado');
            let insertAuditoria22 = await this.CPQuery.insertAuditoria(obj, 'Modificado');
  
            if (!transaction)
              trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
            return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
          }else{
            let actualizaProduc = await this.CPQuery.actualizaInsumo(obj, trx)
            if(actualizaProduc.error) {trx.rollback(); return actualizaProduc };
            if(actualizaProduc.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se puedo actulizar el producto'} };

              trx.commit();

            await this.nivelesVias(obj)

            let insertAuditoria2 = await this.CPQuery.insertAuditoriaMedicamento(obj, 'Modificado');
            let insertAuditoria22 = await this.CPQuery.insertAuditoria(obj, 'Modificado');

            if (!transaction)
              trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
            return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
          }
        }
      }else{
        let validaAsignaSubClase = await this.CPQuery.validaAsignaSubclase(obj);
        if (validaAsignaSubClase.error) {
          return validaAsignaSubClase; // Devuelve el resultado de la validación de subclase si hay un error
        } else {
          if (validaAsignaSubClase.payload.length <= 0) {
            // Asignación de subclase a clase
            let asignarSubclaseClase = await this.CPQuery.asignarSubclaseClase(obj, trx);
            if (asignarSubclaseClase.error) {trx.rollback();return asignarSubclaseClase; }
            if (asignarSubclaseClase.payload.rowCount <= 0) {trx.rollback();return { msg: 'No se pudo asignar la subclase a la clase' };}

            let actualizaProduc = await this.CPQuery.actualizaInsumo(obj, trx)
            if(actualizaProduc.error) {trx.rollback(); return actualizaProduc };
            if(actualizaProduc.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se puedo actulizar el producto'} };

              trx.commit();
  
            await this.nivelesVias(obj)

            let insertAuditoria2 = await this.CPQuery.insertAuditoriaMedicamento(obj, 'Modificado');
            let insertAuditoria22 = await this.CPQuery.insertAuditoria(obj, 'Modificado');
  
            if (!transaction)
              trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
            return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
          }else{
            let actualizaProduc = await this.CPQuery.actualizaInsumo(obj, trx)
            if(actualizaProduc.error) {trx.rollback(); return actualizaProduc };
            if(actualizaProduc.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se puedo actulizar el producto'} };

              trx.commit();

            await this.nivelesVias(obj)

            let insertAuditoria2 = await this.CPQuery.insertAuditoriaMedicamento(obj, 'Modificado');
            let insertAuditoria22 = await this.CPQuery.insertAuditoria(obj, 'Modificado');

            if (!transaction)
              trx.commit(); // Commit de la transacción si no se proporcionó una transacción externa
            return { error: false, payload: { codProducto: obj.codProducto } }; // Devuelve el resultado exitoso de la operación
          }
        }
      }
    }
  }

  async nivelesVias(obj:any, transaction = null){
    let trx;
    if(transaction)
      trx = transaction;
    else
      trx = await this.CPQuery.knex.transaction();

    let viasAdmin: any = []

    console.log("que pasa aqui  entra en nivelesVias ---------------------------- ");
    

    if (obj.viasAdministracion.length > 0) {      
      obj.viasAdministracion.forEach(item => {
        viasAdmin.push(item.id)
      })
      let validaViasAdmin = await this.CPQuery.validaViasAdmin(obj, viasAdmin)

      if (!validaViasAdmin.error){
        
        if (validaViasAdmin.payload.length > 0) {
          
          let params = validaViasAdmin.payload
          let lengthDatos = params.length
          let count = 0
          let item:any

          while (count < lengthDatos) {
            let llave = Object.keys(params)[count]
            item = params[llave]
            count++

            let eliminarViasAdministracion = await this.CPQuery.eliminarViasAdminXProducto(obj, item, trx)
            if(eliminarViasAdministracion?.error) {trx.rollback(); return eliminarViasAdministracion };
            if(eliminarViasAdministracion.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se pudieron eliminar las vias de administracion deseleccionadas'} };            
          }
        }
      }
    }
    

    let viasAdministracion = await this.CPQuery.insertViasAdministracion(obj, trx)
    if(viasAdministracion.error) {trx.rollback(); return viasAdministracion };
    if(viasAdministracion.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se puede insertar las vias de administracion'} };

    console.log("que pasa aqui  entra en viasAdministracion ---------------------------- ", viasAdministracion);

    let actualizaMedicamento = await this.CPQuery.actualizaMedicamento(obj, trx)  
    if(actualizaMedicamento.error) {trx.rollback(); return actualizaMedicamento };
    if(actualizaMedicamento.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se puedo actualizar el medicamento'} };

    console.log("que pasa aqui  entra en actualizaMedicamento ---------------------------- ", actualizaMedicamento);
    
    const nivelesUsoTrue = Object.keys(obj.nivelesUso).filter(clave => obj.nivelesUso[clave].sw_cumple === true).map(clave => obj.nivelesUso[clave]);
    const clavesUsoFalse = Object.keys(obj.nivelesUso).filter(clave => obj.nivelesUso[clave].sw_cumple === false);
    const nivelesUsoFalse = clavesUsoFalse.map(clave => obj.nivelesUso[clave]);
    let campos1 = 'producto_x_nivel_de_uso, codigo_producto, nivel_de_uso_id'
    let valida1 = 'producto_x_nivel_de_uso'

    if (nivelesUsoTrue.length > 0) {      
      let asignar = await this.CPQuery.asignar('inv_producto_x_nivel_de_uso', nivelesUsoTrue, obj.codProducto, campos1, valida1, trx)
      if(asignar.error) {trx.rollback(); return asignar };
      if(asignar.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se puede insertar el nivel de uso'} };
    }
    
    if (nivelesUsoFalse.length > 0) { 
      let campo = 'producto_x_nivel_de_uso'
      let borrar = await this.CPQuery.borrar('inv_producto_x_nivel_de_uso', nivelesUsoFalse, obj.codProducto, campo, valida1, trx)
      if(borrar.error) {trx.rollback(); return borrar };
    }
    
    const nivelesAtencionTrue = Object.keys(obj.nivelesAtencion).filter(clave => obj.nivelesAtencion[clave].sw_cumple === true).map(clave => obj.nivelesAtencion[clave]);
    const clavesAtencionFalse = Object.keys(obj.nivelesAtencion).filter(clave => obj.nivelesAtencion[clave].sw_cumple === false);
    const nivelesAtencionFalse = clavesAtencionFalse.map(clave => obj.nivelesAtencion[clave]);
    let campos2 = 'producto_x_nivel,	codigo_producto,	nivel'
    let valida2 = 'producto_x_nivel'

    if (nivelesAtencionTrue.length > 0) {
      let asignar2 = await this.CPQuery.asignar('inv_producto_x_nivel_atencion', nivelesAtencionTrue, obj.codProducto, campos2, valida2, trx)
      if(asignar2.error) {trx.rollback(); return asignar2 };
      if(asignar2.payload.rowCount <= 0) {trx.rollback(); return {msg: 'No se puede insertar el nivel de atencion'} };      
    }
    
    if (nivelesAtencionFalse.length > 0) {
      let campo2 = 'producto_x_nivel'
      let borrar2 = await this.CPQuery.borrar('inv_producto_x_nivel_atencion', nivelesAtencionFalse, obj.codProducto, campo2, valida2, trx)
      if(borrar2.error) {trx.rollback(); return borrar2 };
    }

    if(!transaction)
    trx.commit();
    return {error: false, payload: {codProducto: obj.codProducto}};
  }
}

export default OrdenesComprasHelper;