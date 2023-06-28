import documentosBodegasQuery from './documentosBodegas.query'
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import { B } from '@angular/cdk/keycodes';


class documentosBodegasHelpers {
  documentosBodegasQuery: documentosBodegasQuery;
  Error: Error;
  redis_client: any;


  constructor() {
    this.documentosBodegasQuery = new documentosBodegasQuery();
    this.Error = new Error();
    this.redis_client = new Redis().redis_client;

  }

  async consultarDocumentosUsuario(obj) {

    var lista_documentos_bodega = this.documentosBodegasQuery.consultarDocumentosUsuario(obj)
      .then(resultado => {

        if (resultado.rows.length > 0) {

          return { error: false, payload: resultado };
        } else {
          throw "Error al obtener la lista de proveedores.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      });

    return lista_documentos_bodega;
  }

  async listarEgresos() {

    var lista_Egresos = this.documentosBodegasQuery.listarEgresos()
      .then(resultado => {

        if (resultado.rows.length > 0) {

          return { error: false, payload: resultado };
        } else {
          throw "Error al obtener la lista de egresos.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      });

    return lista_Egresos;
  }

  async listarTiposTerceros() {


    var lista_tipos_terceros = this.documentosBodegasQuery.listarTiposTerceros()
      .then(resultado => {

        if (resultado.rows.length > 0) {

          return { error: false, payload: resultado };
        } else {
          throw "Error al obtener la lista de los tipos de terceros.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      });

    return lista_tipos_terceros;
  }


  async listarCleintesBodegas(obj) {


    console.log("obj en listarCleintesBodegas >> ", obj);

    var lista_clientes_bodega = this.documentosBodegasQuery.listarCleintesBodegas(obj)
      .then(resultado => {

        if (resultado.rows.length > 0) {

          return { error: false, payload: resultado };
        } else {
          throw "Error al obtener la lista de clientes.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      });

    return lista_clientes_bodega;
  }


  async listarProductosBodegas(obj) {


    console.log("obj en listarProductosBodegas >> ", obj);

    var lista_productos_bodega = this.documentosBodegasQuery.listarProductosBodegas(obj)
      .then(resultado => {

        console.log("respuesta en listarProductosBodegas >>> ", resultado.rows);
        

        if (resultado.rows.length > 0) {

          return { error: false, payload: resultado };
        } else {
          throw "Error al obtener la lista de productos.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      });

    return lista_productos_bodega;
  }
 
 
  async listarLotesDocumentos(obj) {


    console.log("obj en listarLotesDocumentos >> ", obj);

    var lista_lotes_bodega = this.documentosBodegasQuery.listarLotesDocumentos(obj)
      .then(resultado => {

        console.log("respuesta en listarLotesDocumentos >>> ", resultado.rows);
        

        if (resultado.rows.length > 0) {

          return { error: false, payload: resultado };
        } else {
          throw "Error al obtener la lista de lotes.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      });

    return lista_lotes_bodega;
  }


  async obtener_identificicador_movimiento_temporal() {

    var identicador_movimiento_temporal = this.documentosBodegasQuery.obtener_identificicador_movimiento_temporal()
      .then(resultado => {

        console.log("respuesta en obtener_identificicador_movimiento_temporal >>> ", resultado.rows);
        

        if (resultado.rows.length > 0) {

          return { error: false, payload: resultado };
        } else {
          throw "Error al obtener la lista de lotes.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      });

    return identicador_movimiento_temporal;
  }


  async ingresar_movimiento_bodega_temporal(obj) {
    
    var identicador_movimiento_temporal = this.documentosBodegasQuery.ingresar_movimiento_bodega_temporal(obj)
      .then(resultado => {

        console.log("respuesta en ingresar_movimiento_bodega_temporal >>> ", resultado.rows);
        

        if (resultado.rows.length > 0) {

          return { error: false, payload: resultado };
        } else {
          throw "Error al obtener la lista de lotes.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      });

    return identicador_movimiento_temporal;
  }

  async generarMovimientoConceptoEgresoTmp(obj) {
    
    var MovimientoConceptoEgreso_tmp = this.documentosBodegasQuery.generarMovimientoConceptoEgresoTmp(obj)
      .then(resultado => {

        console.log("respuesta en generarMovimientoConceptoEgresoTmp >>> ", resultado.rows);
        

        if (resultado.rows.length > 0) {

          return { error: false, payload: resultado };
        } else {
          throw "Error al obtener la lista de lotes.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      });

    return MovimientoConceptoEgreso_tmp;
  }



  async consultarItem(params) {
    console.log("consultarItem ----------- 2");
    

    var consultarItem = this.documentosBodegasQuery.consultarItem(params).then(resultado => {

      console.log("respuesta en consultarItem >>> ", resultado.rows);

      if (resultado.rows) {

        return { error: false, payload: resultado };
      } else {
        throw "Error al obtener la lista de lotes.";
      }
    }).catch(err => {
      return { error: true, payload: err };
    });

    return consultarItem;
  }


  async guardarItemE007(obj) {
    
    var ItemE007 = this.documentosBodegasQuery.guardarItemE007(obj)
      .then(resultado => {

        console.log("respuesta en guardarItemE007 >>> ", resultado.rows);
        

        if (resultado.rows.length > 0) {

          return { error: false, payload: resultado };
        } else {
          throw "Error al guardar el Item E007.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      });

    return ItemE007;
  }

  async eliminarItemE007(obj){

    var eliminarItem = this.documentosBodegasQuery.eliminarItemE007(obj)
      .then(resultado => {
        console.log("respuesta en eliminarItemE007 >>> ", resultado.rows);
        if (resultado.rows.length > 0) {
          return { error: false, payload: resultado };

        } else {
          throw "Error al eliminar el Item E007.";

        }
      })
      .catch(err => {
        return { error: true, payload: err };
      });
    return eliminarItem;
  }

  async listarProductosAdd(obj) {

    var lista_Productos_seleccionados = this.documentosBodegasQuery.listarProductosAdd(obj)
      .then(resultado => {

        if (resultado.rows.length > 0) {

          return { error: false, payload: resultado };
        } else {
          throw "Error al obtener la lista de productos añadidos.";
        }
      })
      .catch(err => {
        return { error: true, payload: err };
      });

    return lista_Productos_seleccionados;
  }

  // funcion de crear documentos (llama a las subconsultas)

  async crearDocumento(obj) {

    var documento =[];
    var crearDocumento = this.documentosBodegasQuery.consultar_documento_bodega_temporal(obj)
      .then(documento_temporal => {

        if (documento_temporal.rows.length <= 0) {

          throw "Se ha generado un error o el documento está vacío...";
        } else {

          documento = documento_temporal.rows[0];
          var documento_id = documento_temporal.rows[0].documento_id;          
          var empresa_id = documento_temporal.rows[0].empresa_id;
          var centro_utilidad = documento_temporal.rows[0].centro_utilidad;
          var bodega = documento_temporal.rows[0].bodega;

          var detalleDocumentoTemporal = this.documentosBodegasQuery.consultar_detalle_movimiento_bodega_temporal(obj)
            .then(async detalle_documento_temporal => {
              if (detalle_documento_temporal.rows.length <= 0) {

                throw "Se ha generado un error o el documento está vacío...";
              } else {
                documento['detalle']= detalle_documento_temporal.rows;
                console.log("veamos si vamos bien >>>>>> ", documento);
                
                var  numeracionDocumento= await this.documentosBodegasQuery.obtener_numeracion_documento(empresa_id, documento_id)
                .then(async numeracion_documento =>{
                  if (numeracion_documento.rows.length <= 0) {

                    throw "Se ha generado un error o el documento está vacío...";
                  } else {
                    console.log("\n\n\n\n\n\n\n\n\n\n\n\nnumeracion_documento >>>>>>> ", numeracion_documento.rows[0]);

                    var numeracionDocumentoActualizado = await this.documentosBodegasQuery.actualizar_numeracion_documento(empresa_id, documento_id)
                    .then(async numeracion_documento_actualizado =>{
                      if (detalle_documento_temporal.rows.length <= 0) {

                        throw "Se ha generado un error o el documento está vacío...";
                      } else {
                        console.log("numeracion_documento_actualizado >>>>>> ", numeracion_documento_actualizado);
                        
                        var prefijo_documento = numeracion_documento_actualizado.rows[0].prefijo;
                        var numeracion_documento = numeracion_documento_actualizado.rows[0].numeracion;
                        var observacion = documento_temporal.rows[0].observacion;


                        var ingresoMovimientoBodega = await this.documentosBodegasQuery.ingresar_movimiento_bodega(documento_id, empresa_id, centro_utilidad, bodega, prefijo_documento, numeracion_documento, observacion, obj.usuarioId)
                        .then(ingreso_movimiento_bodega => {

                        })

                      }
                    })

                  }
                })
                
                
              }
            })

            return detalleDocumentoTemporal;
        }
      })
      .catch(err => {
        console.log("error >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ", err );
        
        return { error: true, payload: err };
      });
    console.log("al terminar crearDocumento >>> ", crearDocumento);

    return crearDocumento;
  }

    


}

export default documentosBodegasHelpers;