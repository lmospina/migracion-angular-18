import documentosBodegasQuery from './documentosBodegas.query'
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import Global from '../../global_helpers/global.helpers';
import ordenesComprasQuery from '../ordenesCompra/ordenesCompra.query';
import pedidosFarmaciasQuery from '../pedidosFarmacias/pedidosFarmacias.query';
import { format } from 'date-fns';


class documentosBodegasHelpers {
  documentosBodegasQuery: documentosBodegasQuery;
  ordenesComprasQuery: any;
  pedidosFarmaciasQuery: any;
  Error: Error;
  redis_client: any;
  Global: Global;


  constructor() {
    this.documentosBodegasQuery = new documentosBodegasQuery();
    this.ordenesComprasQuery = new ordenesComprasQuery();
    this.pedidosFarmaciasQuery = new pedidosFarmaciasQuery();
    this.Error = new Error();
    this.redis_client = new Redis().redis_client;
    this.Global = new Global();

  }

  /**
   *  valida la infomaciopn de los documentos de bodegas
   * @param obj - array {empresaId: string,centroUtilidadId: string,bodegaId: string,usuarioId: string}
   * @returns
   */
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

  async listarEgresos(obj) {

    var lista_Egresos = this.documentosBodegasQuery.listarEgresos(obj)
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

  /**
   * valdida que exista el cliente
   * @param obj array {filtroBusqueda}
   * @returns
   */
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


  /**
   * Valida que se obtenga la informacion de los productos
   * @param obj array {empresaId, centroUtilidadId, bodegaId, filtroBusqueda, filtroBusqueda}
   * @returns
   */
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

  /**
   * Valida que se obtenga la informacion de los lotes
   * @param obj  array {codigo, empresaId, centroUtilidadId, bodegaId}
   * @returns
   */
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

  /**
   * valia que que se obtenga el dentificador del movimiento del temporal
   * @returns
   */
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

  /**
   * valida que se ingrese el temporal del documento de boedga
   * @param obj array { doc_tmp_id, observacion, usuario_id, bodega_doc_id }
   * @returns
   */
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

  /**
   * genera el movimiento del concepto ingreso
   * @param obj array { doc_tmp_id, sw_costo_manual, concepto_egreso_id, bodega_doc_id, empresa_id, usuario_id, tercero_id, tipo_id_tercero }
   * @param doc_tmp_id =>  id del temporal del documento
   * @param sw_costo_manual => valor del costo manual
   * @param concepto_egreso_id =>
   * @param bodega_doc_id => bodega en la cual se esta realizando la operacion
   * @param empresa_id => empresa en la cual se esta realizando la operacion
   * @param usuario_id => id del usuaio quien realiza la operacion
   * @param tercero_id =>  id del tercero
   * @param tipo_id_tercero =>  tipo de identifacion del tercero
   * @returns
   */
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

  /**
   * Consulta si el item ya existe en el temporal del documento bodega
   * @param params array { doc_tmp_id, codigo_producto, total_costo, disponible, lote }
   * @param doc_tmp_id : id del temporal del documento
   * @param codigo_producto : codigo del producto que se va aguardar
   * @param total_costo : valor total
   * @param disponible : cantidad disponile
   * @param lote: array { tipo_id_tercero, tercero_id, observacion, concepto_egreso_id, bodegas_doc_id }
   * @param bodega_doc_id : bodega en la cual se esta realizando la operacion
   * @param empresa_id : empresa en la cual se esta realizando la operacion
   * @param usuario_id : id del usuaio quien realiza la operacion
   * @returns
   */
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


  /**
   * valida si guarda el item en el temporal documento
  * @param obj array { doc_tmp_id, codigo_producto, total_costo, disponible, lote }
  * @param doc_tmp_id : id del temporal del documento
  * @param codigo_producto : codigo del producto que se va aguardar
  * @param total_costo : valor total
  * @param disponible : cantidad disponile
  * @param lote: array { tipo_id_tercero, tercero_id, observacion, concepto_egreso_id, bodegas_doc_id }
  * @param bodega_doc_id : bodega en la cual se esta realizando la operacion
  * @param empresa_id : empresa en la cual se esta realizando la operacion
  * @param usuario_id : id del usuaio quien realiza la operacion
  * @returns
  */
  async guardarItemE007(obj) {

    var ItemE007 = this.documentosBodegasQuery.guardarItemE007(obj)
      .then(resultado => {

        console.log("respuesta en guardarItemE007 >>> ", resultado);


        if (resultado.rowCount > 0) {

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

  /**
   * valida que se elimine el producto de en la base de datos
   * @param obj array {item_id, doc_tmp_id}
   * item_id ide del item a eliminar
   * doc_tmp_id id del temporal a eliminar
   * @returns
   */
  async eliminarItemE007(obj) {

    var eliminarItem = this.documentosBodegasQuery.eliminarItemE007(obj)
      .then(resultado => {
        console.log("respuesta en eliminarItemE007 >>> ", resultado);
        if (resultado.rows.length > 0 || resultado.rowCount > 0) {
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

  /**
   * Metodo que lista los productos agregados al temporal del documento
   * @param obj array: {doc_tmp_id }
   * @returns
   */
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

  // funcion de crear documentos general (llama a las subconsultas)

  async crearDocumento(obj, transacion = null) {

    let trx = (transacion ? transacion : await this.documentosBodegasQuery.knex.transaction());

    var documento = [];
    var crearDocumento = await this.documentosBodegasQuery.consultar_documento_bodega_temporal(obj)
      .then(async documento_temporal => {

        if (documento_temporal.rows.length <= 0) {

          throw "EL temporal del documento no existe o el documento está vacío...";
        } else {

          documento = documento_temporal.rows[0];
          var documento_id = documento_temporal.rows[0].documento_id;
          var empresa_id = documento_temporal.rows[0].empresa_id;
          var centro_utilidad = documento_temporal.rows[0].centro_utilidad;
          var bodega = documento_temporal.rows[0].bodega;

          return await this.documentosBodegasQuery.consultarDetalleMovimientoBodegaTemporal(obj.doc_tmp_id , obj.usuarioId)
            .then(async detalle_documento_temporal => {
              if (detalle_documento_temporal.rows.length <= 0) {

                throw "Se ha generado un error o el documento está vacío...";
              } else {

                documento['detalle'] = detalle_documento_temporal.rows[0];
                return await this.documentosBodegasQuery.obtener_numeracion_documento(empresa_id, documento_id)
                  .then(async numeracion_documento => {

                    if (numeracion_documento.rows.length <= 0) {
                      throw "no se ha podido obtener el numero de documento.";
                    } else {

                      documento['numero_documento'] = numeracion_documento.rows[0];
                      return await this.documentosBodegasQuery.actualizar_numeracion_documento(empresa_id, documento_id, trx)
                        .then(async numeracion_documento_actualizado => {
                          console.log("actualizar_numeracion_documento >>>  ", numeracion_documento_actualizado);

                          if (numeracion_documento_actualizado.error) {
                            trx.rollback();
                            throw numeracion_documento_actualizado;
                          }
                          else if (numeracion_documento_actualizado.rowCount <= 0 || numeracion_documento_actualizado.payload <= 0) {

                            throw "no se ha podido actualizar el numero de documento ";
                          } else {

                            var prefijo_documento = documento['numero_documento'].prefijo;
                            var numeracion_documento = documento['numero_documento'].numeracion;
                            var observacion = documento_temporal.rows[0].observacion;

                            return await this.documentosBodegasQuery.ingresar_movimiento_bodega(documento_id, empresa_id, centro_utilidad, bodega, prefijo_documento, numeracion_documento, observacion, obj.usuarioId, trx)
                              .then(ingreso_movimiento_bodega => {
                                console.log("actualizar_numeracion_documento >>>  ", ingreso_movimiento_bodega);

                                //  console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>   111   <<<<<<<<<<<<<<<<<<<<<<<<<<<<<");

                                if (ingreso_movimiento_bodega.error) {
                                  //  console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>   222   <<<<<<<<<<<<<<<<<<<<<<<<<<<<<");

                                  trx.rollback();
                                  throw ingreso_movimiento_bodega;
                                }
                                else if (ingreso_movimiento_bodega.rowCount <= 0 || ingreso_movimiento_bodega.payload <= 0) {
                                  //  console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>   333   <<<<<<<<<<<<<<<<<<<<<<<<<<<<<");

                                  trx.rollback();
                                  throw "error al ingresar en el movimiento bodega";
                                } else {
                                  // console.log("\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n/-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--//-/-/-/--/\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n");

                                  return { resultado: { empresa_id: empresa_id, prefijo_documento: prefijo_documento, numeracion_documento: numeracion_documento, observacion: observacion }, trx: trx }

                                }
                              })

                          }
                        })

                    }
                  })
              }
            })

          // return detalleDocumentoTemporal;
          return { error: false, payload: documento };
        }
      })
      .catch(err => {
        console.log("error >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> ", err);

        return { error: true, payload: err };
      });
    console.log("al terminar crearDocumento >>> ", crearDocumento);

    return crearDocumento;
  }

  async eliminarGetDocTemporal(obj:any)
  {
    let trx = await this.documentosBodegasQuery.knex.transaction();

    await this.documentosBodegasQuery.eliminarDocumentoTemporal_d(obj, trx);
    await this.documentosBodegasQuery.eliminarMovimientoConceptoEgreso(obj, trx);
    await this.documentosBodegasQuery.deleteDocumentoTemporal(obj, trx);

    // trx.rollback();
    trx.commit();
    return false;

  }



  async agregarMovimientoConceptoEgreso(parametros, transaction = null) {

    let trx = (transaction ? transaction : await this.documentosBodegasQuery.knex.transaction());

    var movimiento_conceptos_egresos_agregado = this.documentosBodegasQuery.agregarMovimientoConceptoEgreso(parametros, trx)
      .then(movimientoConceptosEgresosAgregado => {

        console.log("\n\n\n\n\n\n\n\n\n >>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>> movimientoConceptosEgresosAgregado <<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<< ", movimientoConceptosEgresosAgregado);

        if (movimientoConceptosEgresosAgregado.error) {
          trx.rollback();
          console.log("1");


          throw movimientoConceptosEgresosAgregado;
        }
        else if (movimientoConceptosEgresosAgregado.rowCount <= 0 || movimientoConceptosEgresosAgregado.payload <= 0) {
          console.log("2");
          trx.rollback();
          throw "Error al guardar el movimiento concepto egreso .";
        } else {
          return { error: false, payload: movimientoConceptosEgresosAgregado, trx: trx };
        }
      })

    return movimiento_conceptos_egresos_agregado;
  }


  async agregardocumento_d(paramatros, transaction = null) {
    let trx = (transaction ? transaction : await this.documentosBodegasQuery.knex.transaction());
    var documento_d_agregado = this.documentosBodegasQuery.agregardocumento_d(paramatros, trx)
      .then(documentoD => {

        if (documentoD.error) {
          trx.rollback();
          throw documentoD;

        } else if (documentoD.rowCount <= 0 || documentoD.payload <= 0) {
          trx.rollback();
          throw "Error al guardar el movimiento concepto egreso .";

        }
        else {
          return { error: false, payload: documentoD, trx: trx };
        }

      })
    return documento_d_agregado;

  }


  async eliminarMovimientoConceptoEgreso(paramatros, transaction = null) {
    let trx = (transaction ? transaction : await this.documentosBodegasQuery.knex.transaction());

    var eliminar_movimiento_concepto_egreso = this.documentosBodegasQuery.eliminarMovimientoConceptoEgreso(paramatros, trx)
      .then(resultado => {
        if (resultado.rowCount <= 0 || resultado.payload <= 0) {
          trx.rollback();

          throw "Error al eliminar el temporal del movimiento concepto egreso .";
        } else if (resultado.error) {

          trx.rollback();
          throw resultado;
        } else {
          return { error: false, payload: resultado, trx: trx };
        }
      })

    return eliminar_movimiento_concepto_egreso;
  }


  async eliminarDocumentoTemporal_d(paramatros, transaction = null) {
    let trx = (transaction ? transaction : await this.documentosBodegasQuery.knex.transaction());

    var eliminar_documento_d = this.documentosBodegasQuery.eliminarDocumentoTemporal_d(paramatros, trx)
      .then(resultado => {
        if (resultado.rowCount <= 0 || resultado.payload <= 0) {
          trx.rollback();

          throw "Error al eliminar el temporal del detalle del documento .";
        } else if (resultado.error) {

          trx.rollback();
          throw resultado;
        } else {
          return { error: false, payload: resultado, trx: trx };
        }
      })

    return eliminar_documento_d;
  }

  async getDoc(parametros) {
    var documento = this.documentosBodegasQuery.getDoc(parametros).
      then(doc => {
        console.log("veamos que hay en doc >>>>>>>>>>>>>>>>>>> ", doc);

        if (doc.rowCount <= 0 || doc.payload <= 0) {
          throw "Error al obtener el documento .";
        } else if (doc.error) {
          throw doc;
        } else {
          return doc;
        }
      })
    return documento;
  }

  async consultar_detalle_documento(parametros) {
    var documento_detalle = this.documentosBodegasQuery.consultar_detalle_documento(parametros).
      then(detalle_doc => {
        console.log("veamos que hay en doc >>>>>>>>>>>>>>>>>>> ", detalle_doc);

        if (detalle_doc.rowCount <= 0 || detalle_doc.payload <= 0) {
          throw "Error al obtener el detalle del documento .";
        } else if (detalle_doc.error) {
          throw detalle_doc;
        } else {
          return detalle_doc;
        }
      })
    return documento_detalle;
  }

  async listarClienteId(parametros) {
    var cliente_id = this.documentosBodegasQuery.listarClienteId(parametros).
      then(cliente => {

        if (cliente.rowCount <= 0 || cliente.payload <= 0) {
          throw "Error al obtener el tercero.";
        } else if (cliente.error) {
          throw cliente;
        } else {
          return cliente;
        }
      })
    return cliente_id;
  }

  async generarPDfDocumentoBodega(parametros) {
    console.log("parametros.tipo_doc_bodega_id >>> ", parametros);
    var formatoDocumentoPdf = null;

    let documento_cabecera: any = await this.getDoc(parametros);
    var documento_detalle = null;

    if (parametros.tipo_doc_bodega_id == 'E007') {
      formatoDocumentoPdf = 'documentoE007.html'
      documento_detalle = await this.consultar_detalle_documento(parametros);
    }else
    {
      throw {msg:`El documento ${parametros.tipo_doc_bodega_id} no se ecuentra parametrizado.`}
    }
    let listarClienteId: any = await this.listarClienteId(parametros);
    let egreso: any = await this.documentosBodegasQuery.listarEgresos(parametros.tipoEngreso);


    if (documento_cabecera.rowCount <= 0 || documento_cabecera.payload <= 0) { throw "Error al obtener el documento ."; }
    if (documento_cabecera.error) { throw documento_cabecera; }
    if (documento_detalle.rowCount <= 0 || documento_detalle.payload <= 0) { throw "Error al obtener el detalle documento ."; }
    if (documento_detalle.error) { throw documento_detalle; }

    var documento = {
      'cabecera': documento_cabecera.payload[0],
      'detalle': documento_detalle.payload,
      'footerr': {
        nombreUsuario: parametros.usuarioId,
        fechaActual: this.Global.dateFrmt2(new Date()),
      }
    }

    documento.cabecera.fecha_registro = this.Global.dateFrmt2(documento.cabecera.fecha_registro)
    documento.cabecera['tipoEngreso'] = egreso.rows[0];
    documento.cabecera['cliente'] =  listarClienteId[0].tipo_id_tercero +" "+listarClienteId[0].tercero_id+": "+listarClienteId[0].nombre_tercero;

    console.log("el documento total es >>>> ", documento);

    try {
      let obj = {
        name: this.Global.ramdom(10) + "_" + this.Global.dateFrmt1(new Date()),
        html: `./sources/documentosbodegas/reports/${formatoDocumentoPdf}`, //-----------------
        helpers: { formatMoney: this.Global.formatMoney },
        fechaActual: this.Global.dateFrmt1(new Date()),
        data: { info: documento },
        makeHtml: true,
        serverUrl: parametros.serverUrl,
        margin: "100px",
        footer: {
          contents: {
            default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
          }
        },
      }

      console.log("obj para pdf >>>> ", obj);
      const response = await this.Global.generatePdf(obj);
      return response;
    } catch (error) {
      console.log("algo esta mal >>> ", error);

    }

  }

  async crearHtmlAutorizacion(parametros) {
    console.log("parametros >>>< ", parametros);


    let documento_cabecera: any = (await this.getDoc(parametros)).payload;
    let autorizacionIngreso: any = await this.documentosBodegasQuery.consultarAutorizacionesIngreso(parametros);
    let autorizacionProveedor: any = await this.documentosBodegasQuery.consultarAutorizacionesProveedor(parametros);

    const fechas = new Date();
    const formato = 'dd-MM-yyyy';
    const today = format(fechas, formato);
    documento_cabecera[0]['usuario']=parametros.usuarioId;
    documento_cabecera[0]['fechaActual']=today;


    if (autorizacionIngreso.length > 0) {


      var documento = {
        'cabecera': documento_cabecera[0],
        'detalle': autorizacionIngreso[0],
        'adicional': autorizacionProveedor[0],
        'footerr': {
          nombreUsuario: documento_cabecera[0].usuario,
          fechaActual: this.Global.dateFrmt2(new Date()),
        }
      }

      let obj = {
        name: this.Global.ramdom(10) + "_" + this.Global.dateFrmt1(new Date()),
        html: `./sources/documentosbodegas/reports/autorizacionI002.html`,
        helpers: { formatMoney: this.Global.formatMoney },
        fechaActual: this.Global.dateFrmt1(new Date()),
        data: { info: documento },
        makeHtml: true,
        serverUrl: parametros.serverUrl,
        margin: "100px",
        footer: {
          contents: {
            default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
          }
        },
      }

      console.log("obj para pdf >>>> ", obj);
      const response = await this.Global.generatePdf(obj);
      return response;

    } else {
      throw{msg:'NO TIENE PRODUCTOS AUTORIZADOS'};
    }
  }

  async imprimirTorre(parametros: any)
  {
    let documento_cabecera: any = (await this.getDoc(parametros)).payload;
    let torre: any = await this.documentosBodegasQuery.consultar_torre_documento(parametros);

    const formato = 'dd-MM-yyyy HH:mm:ss';
    documento_cabecera[0].fecha_registro =format(documento_cabecera[0].fecha_registro, formato);
    documento_cabecera[0]['edb_id'] = parametros.prefijoFactura +" "+ parametros.numeroFactura;

    console.log("veamos documento_cabecera en imprimirTorre >>>>  ", documento_cabecera);
    console.log("veamos torre en imprimirTorre >>>>  ", torre);

    var documento = {
      'cabecera': documento_cabecera[0],
      'detalle': torre[0],
      'footerr': {
        nombreUsuario: parametros.nombreUsuario,
        fechaActual: this.Global.dateFrmt2(new Date()),
      }
    }

    let obj = {
      name: this.Global.ramdom(10) + "_" + this.Global.dateFrmt1(new Date()),
      html: `./sources/documentosbodegas/reports/documentoI011.html`,
      helpers: { formatMoney: this.Global.formatMoney },
      fechaActual: this.Global.dateFrmt1(new Date()),
      data: { info: documento },
      makeHtml: true,
      serverUrl: parametros.serverUrl,
      margin: "100px",
      footer: {
        contents: {
          default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
        }
      },
    }

    const response = await this.Global.generatePdf(obj);
    return response;
  }

  async insertItemFOC(obj: any) {
    let response = await this.documentosBodegasQuery.isExistenciaEnBodegaDestino(obj)
    if (response.length > 0) {
      await this.documentosBodegasQuery.insertItemFOC(obj)
      return { error: false, payload: '1' }
    } else {
      return { error: false, payload: '2' }
    }
  }

  async deleteItemProducto(obj: any) {
    let trx = await this.documentosBodegasQuery.knex.transaction();
    await this.documentosBodegasQuery.deleteProductoMovTem(obj, trx)
    await this.documentosBodegasQuery.deleteItemProductoFOC(obj, trx)
    trx.commit();
    return false
  }

  async deleteGetDocTemp(obj: any) {
    let trx = await this.documentosBodegasQuery.knex.transaction();
    await this.deleteItemProducto(obj)
    await this.documentosBodegasQuery.deleteDocTemporal(obj, trx)
    trx.commit();
    return false
  }

  async newDocTempI002(obj: any) {
    let trx = await this.documentosBodegasQuery.knex.transaction();
    let dias_venc;
    let response = await this.documentosBodegasQuery.obtenerDiasVencimiento(obj)
    dias_venc = response.length ? response[0].valor : 45;
    let result = await this.documentosBodegasQuery.newDocTemp(obj, trx)
    let datos = {
      bodegasDocId: obj.bodegasDocId,
      observacion: obj.observacion,
      usuarioId: obj.usuarioId,
      docTmpId: result[0].doc_tmp_id,
      cliente: obj.cliente,
      multiple: obj.multiple,
      farmacia: obj.farmacia,
      ordenPedidoId: obj.ordenPedidoId
    }
    await this.documentosBodegasQuery.updateMovimientoBodegaTemp(datos, trx)
    await this.documentosBodegasQuery.insertBodegasMovimientoOrdenesCompraTmp(datos, trx)
    trx.commit();
    return false
  }

  async addItemDocTemporalI002(obj: any) {
    let trx = await this.documentosBodegasQuery.knex.transaction();
    let bodega = '';
    if (obj.prefijo !== '') {
      bodega = obj.prefijo;
    }

    let result = await this.documentosBodegasQuery.isExistenciaBodega(obj)

    if (result.length === 0) {
      throw { error: true, msg: "EL producto " + obj.codProucto + " no esta relacionado en existencias_bodega." };
    } else {
      obj.empresaId = (bodega !== '' && bodega !== undefined) ? '03' : result[0].empresa_id;
      obj.centroUtilidad = (bodega !== '' && bodega !== undefined) ? '1 ' : result[0].centro_utilidad;
      obj.bodega = (bodega !== '' && bodega !== undefined) ? bodega : result[0].bodega;

      let resultB = await this.documentosBodegasQuery.isBodegaDestino(obj)
      if (resultB.length !== 0) {
        obj.bodegaDestino = resultB[0].bodega_destino;
        // return G.Q.nfcall(__traslado,that,parametros);
      } else {
        await this.ordenesComprasQuery.insertarBodegaMovimientoTmpProducto(obj, trx)
        trx.commit();
        return false
      }
    }
  }

  async eliminarProductoMovimientoBodegaTemporal(obj: any) {
    let trx = await this.documentosBodegasQuery.knex.transaction();
    console.log("eliminarProductoMovimientoBodegaTemporal helper -------------------------- ", obj);

    await this.documentosBodegasQuery.deleteProductoMovTem(obj, trx)
    let paramteros = {
      itemId: obj.itemId,
      tipoDelete: 0
    }
    await this.documentosBodegasQuery.deleteItemProductoFOC(paramteros, trx)
    trx.commit();
    return false
  }

  async execCrearDocumento(obj: any) {
    let trx = await this.documentosBodegasQuery.knex.transaction();
    let parametros: any = {}

    var cabecera = [];
    var detalle = [];
    var consulta = [];
    var impuesto = [];
    var comprasTemporal = [];
    let docTemporal
    let result3
    let detalleOc = [];
    let detalleMovimineto = [];

    let resultadoRowOc = await this.ordenesComprasQuery.raw_detalle_orden_compra(obj)
    detalleOc = resultadoRowOc[0]
    if (detalleOc.length)
      throw 'Error al consultar raw_detalle_orden_compra'

    let result = await this.crear_documento(obj, trx)

    parametros.empresaId = result.payload.empresa_id;
    parametros.empresa_id = result.payload.empresa_id;
    parametros.prefijoDocumento = result.payload.prefijo_documento;
    parametros.prefijo = result.payload.prefijo_documento;
    parametros.numeracionDocumento = result.payload.numeracion_documento;
    parametros.numero = result.payload.numeracion_documento;
    parametros.ordenPedidoId = obj.ordenPedidoId;
    parametros.usuarioId = obj.usuarioId;
    parametros.docTempId = obj.docTempId;
    parametros.docTmpId = obj.docTempId;
    parametros.serverUrl = obj.serverUrl;

    let result2 = await this.documentosBodegasQuery.listarGetDocTemporal(parametros)


    if (!result2.length) {
      throw 'Error al consultar listarGetDocTemporal';
    } else {
      docTemporal = result2;
      parametros.contrato_id_legalizacion = docTemporal[0].contrato_id_legalizacion;
      parametros.ped_farmacia = docTemporal[0].ped_farmacia;

      await this.documentosBodegasQuery.agregarBodegasMovimientoOrdenesCompras(parametros)
    }

    if (docTemporal[0].tipo_ingreso == 2)
      result3 = await this.__generarCotizacionAutomaticaIngreso(docTemporal[0], trx)
    if (docTemporal[0]. tipo_ingreso == 3) {
      if (docTemporal[0].multiple && (!obj.bodegas_pedidos || !obj.bodegas_pedidos.length))
        throw 'Error al las bodegas pedidos';
      else
        docTemporal[0].bodegas_pedidos = obj.bodegas_pedidos;
        result3 = await this.__generarPedidoFarmaciaAutomaticoIngreso(docTemporal[0], trx)
      //result3 = return G.Q.nfcall(__generarPedidoFarmaciaAutomaticoIngreso,that , {...docTemporal[0]}, transaccion);
    }


    if (docTemporal[0].tipo_ingreso == 2) {
      if(result3.length <= 0)
          throw 'Error al crear la cotizacion';
      docTemporal[0].numero_cotizacion = result3.numero_cotizacion;
    }
    if (docTemporal[0].tipo_ingreso == 3) {
      if(result3.length <= 0)
          throw 'Error al insertar el detalle del termporal farmacia';
      docTemporal[0].temporalFarmacia = true;
    }



    // result3 = docTemporal;
    const verificarICD = parametros.prefijoDocumento == "ICD";
    parametros.porcentaje_rtf = result2[0].porcentaje_rtf;
    parametros.porcentaje_ica = result2[0].porcentaje_ica;
    parametros.porcentaje_cree = 0;
    parametros.porcentaje_reteiva = (verificarICD) ? 0 : result2[0].porcentaje_reteiva;

    await this.documentosBodegasQuery.updateInvBodegasMovimiento(parametros, trx)

    await this.documentosBodegasQuery.eliminarOrdenPedidoProductosFoc(parametros, trx)

    let result4 = await this.documentosBodegasQuery.listarGetItemsDocTemporal(parametros)

    let resultadoProducto = result4;

    await this.documentosBodegasQuery.eliminar_documento_temporal_d(obj, trx)
    await this.documentosBodegasQuery.deleteDocTemporal(parametros, trx)
    await this.documentosBodegasQuery.fecha_ingreso_orden_compra(parametros, trx)

    let result5 = await this.__modificarComprasOrdenesPedidosDetalle(0, resultadoProducto, 0, trx)

    let result6 = await this.documentosBodegasQuery.listarDocumentoTempIngresoCompras(parametros)
    comprasTemporal = result6[0];
    result6[0].prefijo = parametros.prefijoDocumento;
    result6[0].numero = parametros.numeracionDocumento;

    let result7 = await this.documentosBodegasQuery.insertarRecepcionParcialCabecera(result6[0], trx)

    console.log("result7 listarIngresosAutorizados helper -------------------------------- ", result7);
    resultadoProducto.recepcion_parcial_id = result7[0].recepcion_parcial_id;

    let result8 = await this.__insertarRecepcionParcialDetalle(resultadoProducto, trx)

    let result9 = await this.documentosBodegasQuery.listarIngresosAutorizados(comprasTemporal)


    if (result9.length >= 1) {
      result9[0].prefijo = parametros.prefijoDocumento;
      result9[0].numero = parametros.numeracionDocumento;
      let resultIngresoAutori = this.__ingresoAutorizacion(result9, trx)
    }


    let resultDespacho = await this.documentosBodegasQuery.consultar_detalle_documento_despacho_trx(parametros.numeracionDocumento, parametros.prefijoDocumento, parametros.empresaId, trx)
    detalleMovimineto = resultDespacho
    if(!detalleMovimineto.length)
      throw 'Error al consultar el detalle del documento';
    let resultProducIngresado = await this.documentosBodegasQuery.productos_ingreso_ingreso_orden_compra(obj.ordenPedidoId)
    let tmpIngs = {};
    let tmpIngso = {};

    resultProducIngresado.forEach(item => {
      tmpIngs[item.codigo_producto] = parseInt(item.cantidad);
    });

    detalleMovimineto.forEach(item => {
      tmpIngso[item.codigo_producto] = (tmpIngso[item.codigo_producto] || 0) + parseInt(item.cantidad);
    });

    let errorMsg = '';

    resultadoRowOc.forEach(item => {
      let cnt = ((tmpIngs[item.codigo_producto] || 0) + (tmpIngso[item.codigo_producto] || 0));
      item.numero_unidades = parseInt(item.numero_unidades);
      if(item.numero_unidades < cnt)
          errorMsg = `El producto ${item.codigo_producto}, supera la cantidad solicitada por ${cnt - item.numero_unidades}`;
    });
    if(errorMsg) throw errorMsg;

    // trx.commit();


    let result10 = await this.documentosBodegasQuery.getDoc(parametros, trx)
    cabecera = result10.payload[0];

    let result11 = await this.documentosBodegasQuery.consultar_detalle_documento_despacho(parametros)
    detalle = result11;

    let result12 = await this.documentosBodegasQuery.ordenTercero(parametros)
    consulta = result12;

    let result13 = await this.documentosBodegasQuery.listarParametrosRetencion(parametros)
    impuesto = result13;

    var valores = {
      valorTotal: 0,
      porc_iva: 0,
      ValorSubTotal: 0,
      IvaProducto: 0,
      IvaTotal: 0,
      subtotal: 0,
      total: 0,
      valorRetIva: 0,
      valorRetIca: 0,
      valorRetFte: 0
    };

    let result14 = await this.__impuestos(detalle, impuesto[0], valores, cabecera, trx)

    const fechas = new Date();
    const formato = 'dd-MM-yyyy'; // Cambia el formato según tus necesidades
    const formatoFechas = format(fechas, formato);

    var usuario = obj.usuarioId + ' - ' + obj.nombreUsuario;
    var impresion = { usuarioId: usuario, formatoFecha: formatoFechas };
    parametros.nombreUsuario = usuario

    if (result14.length > 0) {
      const formato2 = 'dd/MM/yyyy HH:mm:ss'; // Cambia el formato según tus necesidades
      const formatoFechas2 = format(result10.payload[0].fecha_registro, formato2);

      result10.payload[0].fecha_registro = formatoFechas2

      let responsePdf = await this.__generarPdf({
        name: 'documentoI002',
        serverUrl: parametros.serverUrl,
        cabecera: result10.payload[0],
        detalle: detalle,
        orden: consulta[0],
        impresion: impresion,
        impuestos: result14[0],
        archivoHtml: 'documentoI002.html',
        reporte: 'documentoI002',
        data: parametros,
        footerr: {
          nombreUsuario: obj.nombreUsuario,
          fechaActual: this.Global.dateFrmt2(new Date()),
        }
      })

      // trx.commit();
      responsePdf.payload.numero_cotizacion = docTemporal[0].numero_cotizacion
      responsePdf.payload.temporalFarmacia = docTemporal[0].temporalFarmacia



      Object.assign(responsePdf.payload, { recepcion_parcial_id: resultadoProducto.recepcion_parcial_id });
      Object.assign(responsePdf.payload, { numero_cotizacion: docTemporal[0].numero_cotizacion });
      Object.assign(responsePdf.payload, { temporalFarmacia: docTemporal[0].temporalFarmacia });
      return responsePdf
    }

  }

  async __generarPdf(obj) {
    const urlPdf = './sources/documentosbodegas/reports/' + obj.archivoHtml;

    var documento = {
      'cabecera': obj.cabecera,
      'detalle': obj.detalle,
      'footerr': {
        nombreUsuario: obj.nombreUsuario,
        fechaActual: this.Global.dateFrmt2(new Date()),
      }
    }

    try {
      let data = {
        name: obj.name + obj.data.prefijo + obj.data.numeracionDocumento,
        html: urlPdf, //-----------------
        helpers: { formatMoney: this.Global.formatMoney },
        fechaActual: this.Global.dateFrmt1(new Date()),
        data: { info: obj },
        makeHtml: true,
        serverUrl: obj.serverUrl,
        margin: "100px",
        footer: {
          contents: {
            default: `<br><p style='margin: 0 !important; padding: 0 !important; text-align: right !important; font-size: 11px !important;'>PRB</p>`
          }
        },
      }

      const response = await this.Global.generatePdf(data);
      return response;
    } catch (error) {
      console.log("algo esta mal >>> ", error);
    }
  }

  async crear_documento(obj: any, trx) {
    // let trx = await this.documentosBodegasQuery.knex.transaction();

    let documento_temporal = await this.documentosBodegasQuery.__consultar_documento_bodega_temporal(obj)

    var documento_id = documento_temporal[0].documento_id;
    var doc_tmp_id = documento_temporal[0].doc_tmp_id;
    var empresa_id = documento_temporal[0].empresa_id;
    var centro_utilidad = documento_temporal[0].centro_utilidad;
    var bodega = documento_temporal[0].bodega;

    let detalle_documento_temporal = await this.documentosBodegasQuery.__consultar_detalle_movimiento_bodega_temporal(obj)

    let numeracion = await this.documentosBodegasQuery.__obtener_numeracion_documento(empresa_id, documento_id)

    var prefijo_documento = numeracion[0].prefijo;
    var numeracion_documento = numeracion[0].numeracion;
    var observacion = documento_temporal[0].observacion;

    await this.documentosBodegasQuery.__ingresar_movimiento_bodega(documento_id, empresa_id, centro_utilidad, bodega, prefijo_documento, numeracion_documento, observacion, obj.usuarioId)

    await this.documentosBodegasQuery.__ingresar_detalle_movimiento_bodega(doc_tmp_id, obj.usuarioId, empresa_id, prefijo_documento, numeracion_documento)

    // trx.commit();
    return { error: false, payload: { empresa_id: empresa_id, prefijo_documento: prefijo_documento, numeracion_documento: numeracion_documento } }
  }

  async listarDocumetosGenerados_I011(obj)
  {

    let listaDocumetosGenerados = await this.documentosBodegasQuery.listarDocumetosGenerados(obj);


    for (const documento of listaDocumetosGenerados) {
      let torre = await this.documentosBodegasQuery.listarTorres(documento);
      documento['torres'] = torre;
    };
      // console.log("veamos el resultado en listaDocumetosGenerados >>>> ", listaDocumetosGenerados);

    return listaDocumetosGenerados;

  }

  async __generarCotizacionAutomaticaIngreso(obj, trx) {

    let result = await this.documentosBodegasQuery.insertarCabeceraCotizacionIngreso(obj, trx)

    if(!result.length)
      throw 'Se presento un error insertarCabeceraCotizacionIngreso';
    else {
      obj.numero_cotizacion = result[0].pedido_cliente_id_tmp;
      await this.documentosBodegasQuery.insertarDestalleCotizacionIngreso(obj, trx)
    }

    result.numero_cotizacion = obj.numero_cotizacion

    return result
  }

  async __modificarComprasOrdenesPedidosDetalle(index, obj, resultado, transaccion) {
    let productos
    let lengthDatos = obj.length
    let count = 0

    while (count => lengthDatos) {

      productos = obj[count]

      let result = await this.documentosBodegasQuery.updateComprasOrdenesPedidosDetalle(productos, transaccion)

      if (!productos) {
        return false;
      }
      count++
      if (count == lengthDatos) {
        ''
        return result;
      }
    }

  }

  async __insertarRecepcionParcialDetalle(obj, transaccion) {
    let productos
    let lengthDatos = obj.length
    let count = 0

    while (count => lengthDatos) {

      productos = obj[count]

      productos.recepcion_parcial_id = obj.recepcion_parcial_id

      let result = await this.documentosBodegasQuery.insertarRecepcionParcialDetalle(productos, transaccion)

      if (!productos) {
        return false;
      }
      count++
      if (count == lengthDatos) {
        return result;
      }
    }
  }

  async __ingresoAutorizacion(obj, trx) {
    let productos
    let lengthDatos = obj.length
    let count = 0
    let resultado = 0

    while (count => lengthDatos) {
      productos = obj[count]

      productos.numero = obj[count].numero;
      productos.prefijo = obj[count].prefijo;

      let result = await this.documentosBodegasQuery.ingresoAutorizacion(productos, trx)

      resultado += result
      count++
      if (count == lengthDatos) {
        return resultado;
      }
    }
  }

  async __impuestos(detalle, impuesto, valores, cabecera, transaccion) {
    let producto
    let lengthDatos = detalle.length
    let count = 0

    while (count <= lengthDatos) {

      producto = detalle[count]

      if (!producto) {

        if (impuesto.sw_rtf === '2' || impuesto.sw_rtf === '3')
          if (valores.subtotal >= parseFloat(impuesto.base_rtf)) {
            valores.valorRetFte = valores.subtotal * (cabecera.porcentaje_rtf / 100);
          } else {
            valores.valorRetFte = 0;
          }

        if (impuesto.sw_ica === '2' || impuesto.sw_ica === '3') {
          if (valores.subtotal >= parseFloat(impuesto.base_ica)) {
            valores.valorRetIca = valores.subtotal * (cabecera.porcentaje_ica / 100);
          } else {
            valores.valorRetIca = 0;
          }
        }

        if (impuesto.sw_reteiva === '2' || impuesto.sw_reteiva === '3')
          if (valores.IvaTotal >= parseFloat(impuesto.base_reteiva)) {
            valores.valorRetIva = valores.IvaTotal * (cabecera.porcentaje_reteiva / 100);
          } else {
            valores.valorRetIva = 0;
          }

        valores.total = ((((valores.subtotal + valores.IvaTotal) - valores.valorRetFte) - valores.valorRetIca) - valores.valorRetIva);
        return [valores]

      }

      count++
      valores.valorTotal += parseFloat(producto.valor_total_1);
      valores.porc_iva = (producto.porcentaje_gravamen / 100) + 1;
      valores.ValorSubTotal = (producto.total_costo / valores.porc_iva);
      valores.IvaProducto = producto.total_costo - valores.ValorSubTotal;
      valores.IvaTotal = parseFloat(valores.IvaTotal + (valores.IvaProducto));
      valores.subtotal += parseFloat(valores.ValorSubTotal);
    }

  }

  async __generarPedidoFarmaciaAutomaticoIngreso(obj, trx){

    let frm = obj.ped_farmacia.split(',');
    obj.empresaDestino = frm[0];
    obj.centroDestino = frm[1];
    obj.bodegaDestino = frm[2];
    obj.urgencia_id = 0;

      if(obj.multiple == true){
        let bod = obj.bodegas_pedidos.filter(item => item.empresa_id != obj.empresa_id);
        if(bod.length == 1){
            obj.empresaId = bod[0].empresa_id;
            obj.centroUtilidadId = bod[0].centro_utilidad_id;
            obj.bodegaId = bod[0].bodega_id;
        } else
            throw 'Error al consultar temporales farmacia';
      } else {
        obj.empresaId = obj.empresa_id;
        obj.centroUtilidadId = obj.centro_utilidad;
        obj.bodegaId = obj.bodega;
      }

    let resultado = await this.pedidosFarmaciasQuery.existeRegistroEncabezadoTemporal(obj.empresaDestino, obj.centroDestino, obj.bodegaDestino, obj.usuario_id)
    console.log('parseInt(resultado[0].cantidad_registros)', parseInt(resultado[0].cantidad_registros), !(parseInt(resultado[0].cantidad_registros) == 0));
    if(!resultado.length)
        throw 'Error al consultar temporales farmacia';
    if(!(parseInt(resultado[0].cantidad_registros) == 0))
        throw 'Ya cuenta con un temporal para esta farmacia cree el pedido o elimine el temporal para poder continuar';
    // return G.Q.ninvoke(that.m_I002, "insertarCabecerTemporalFarmacia", parametros, transaccion);
    let resul = await this.documentosBodegasQuery.insertarCabecerTemporalFarmacia(obj, trx)

    if(resul.rowCount > 0)
        // return G.Q.ninvoke(that.m_I002, "insertarDestalleTemporalFarmacia", parametros, transaccion);
        await this.documentosBodegasQuery.insertarDestalleTemporalFarmacia(obj, trx)
    else
        throw 'Error al insertar la cabecera';
  }

    darFormatoTituloAdicionesDocumento(adicionales){
        let obj = {};
        for (let i in adicionales) {
            let name = i.toUpperCase().replace(/_/g, " ");
            obj[i] = {valor: adicionales[i], titulo: name};
        }
        console.log('obj ::::::::::::::::::::::::::::::', obj);
        return obj;
    }

}

export default documentosBodegasHelpers;
