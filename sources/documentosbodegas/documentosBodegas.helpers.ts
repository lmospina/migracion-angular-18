import DocumentosBodegasQuery from './documentosBodegas.query'
import Error from '../../global_helpers/error/error.helpers';
import Redis from '../../config/redis';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob'
import ordenesComprasQuery from '../ordenesCompra/ordenesCompra.query';
import pedidosFarmaciasQuery from '../pedidosFarmacias/pedidosFarmacias.query';
import pedidosClientesQuery from '../pedidosCliente/pedidosCliente.query';
import E008Helper from '../documentosbodegas/E008/E008.helpers';
import I012Query from '../documentosbodegas/I012/I012.query';
import E017Query from '../documentosbodegas/E017/E017.query';
import E003Query from '../documentosbodegas/E003/E003.query';
import I003Query from '../documentosbodegas/I003/I003.query';
import I008Query from './I008/I008.query';
import { format } from 'date-fns';
import { CLIENTES_ESPECIALES_SINCRONIZACION } from '../../shared/Constants';


class documentosBodegasHelpers {
    dsbsQry: DocumentosBodegasQuery;
    ordenesComprasQuery: any;
    pedidosFarmaciasQuery: any;
    pedidosClientesQuery: any;
    // I012Query: any;
    // E017Query: any;
    // E003Query: any;
    // I003Query: any;
    Error: Error;
    Global: Global;





    constructor() {
        this.dsbsQry = new DocumentosBodegasQuery();
        this.ordenesComprasQuery = new ordenesComprasQuery();
        this.pedidosFarmaciasQuery = new pedidosFarmaciasQuery();
        this.pedidosClientesQuery = new pedidosClientesQuery();
        // this.I012Query = new I012Query();
        // this.E017Query = new E017Query();
        // this.E003Query = new E003Query();
        // this.I003Query = new I003Query();
        this.Error = new Error();
        this.Global = new Global();

    }


    i012Query(): I012Query { return new I012Query(); }
    e017Query(): E017Query { return new E017Query(); }
    e003Query(): E003Query { return new E003Query(); }
    i003Query(): I003Query { return new I003Query(); }
    e008Hlp(): E008Helper { return new E008Helper(); }
    i008Query(): I008Query { return new I008Query(); }



    async prueba() {
        console.log("funciono!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");
        return true
    }

    // /**
    //  *  valida la infomaciopn de los documentos de bodegas
    //  * @param obj - array {empresaId: string,centroUtilidadId: string,bodegaId: string,usuarioId: string}
    //  * @returns
    //  */
    // async consultarDocumentosUsuario(obj) {

    //     var lista_documentos_bodega = this.dsbsQry.consultarDocumentosUsuario(obj)
    //         .then(resultado => {

    //             if (resultado.rows.length > 0) {

    //                 return { error: false, payload: resultado };
    //             } else {
    //                 throw "Error al obtener la lista de documentos usuario.";
    //             }
    //         })
    //         .catch(err => {
    //             return { error: true, payload: err };
    //         });

    //     return lista_documentos_bodega;
    // }

    async listarEgresos(obj) {

        var lista_Egresos = this.dsbsQry.listarEgresos(obj)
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


        var lista_tipos_terceros = this.dsbsQry.listarTiposTerceros()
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

        var lista_clientes_bodega = this.dsbsQry.listarCleintesBodegas(obj)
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

        var lista_produto = null;

        if (obj.tipo_doc == 'E007') {
            lista_produto = await this.dsbsQry.listarProductosBodegas_E007(obj);
        } else if (obj.tipo_doc == 'I007') {
            lista_produto = await this.dsbsQry.listarProductosBodegas_I007(obj);
        } else if (obj.tipo_doc == 'E009' || obj.tipo_doc == 'E017') {
            lista_produto = await this.dsbsQry.listarProductosBodegas_E009(obj);
        } else if (obj.tipo_doc == 'E003') {
            lista_produto = await this.dsbsQry.listarProductosBodegas_E003(obj)
        } else if (obj.tipo_doc == 'I003') {
            lista_produto = await this.dsbsQry.listarProductosBodegas_I003(obj)
        }


        if (lista_produto == null) {
            throw { msg: 'No se encontró ningún producto' }
        }

        return lista_produto;
    }

    /**
     * Valida que se obtenga la informacion de los lotes
     * @param obj  array {codigo, empresaId, centroUtilidadId, bodegaId}
     * @returns
     */
    async listarLotesDocumentos(obj) {

        console.log("obj en listarLotesDocumentos >> ", obj);

        var lista_lotes_bodega = this.dsbsQry.listarLotesDocumentos(obj)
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

        var identicador_movimiento_temporal = this.dsbsQry.obtener_identificicador_movimiento_temporal()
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

        var identicador_movimiento_temporal = this.dsbsQry.ingresar_movimiento_bodega_temporal(obj)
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

        var MovimientoConceptoEgreso_tmp = this.dsbsQry.generarMovimientoConceptoEgresoTmp(obj)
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
        console.log("consultarItem ----------- 2", params);

        var consultarItem = this.dsbsQry.consultarItem(params).then(resultado => {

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

        var ItemE007 = this.dsbsQry.guardarItemE007(obj)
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
     * Metodo que lista los productos agregados al temporal del documento
     * @param obj array: {doc_tmp_id }
     * @returns
     */
    async listarProductosAdd(obj) {

        var lista_Productos_seleccionados = this.dsbsQry.listarProductosAdd(obj)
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

        // let trx = (transacion ? transacion : await this.dsbsQry.knex.transaction());
        // glob.trx = trx;
        let trx = await this.Global.crearTrx(transacion);
        var documento = [];
        var crearDocumento = await this.dsbsQry.consultarDocumentoBodegaTemporal(obj)
            .then(async documento_temporal => {

                if (documento_temporal.rows.length <= 0) {

                    throw "EL temporal del documento no existe o el documento está vacío...";
                } else {

                    documento = documento_temporal.rows[0];
                    var documento_id = documento_temporal.rows[0].documento_id;
                    var empresa_id = documento_temporal.rows[0].empresa_id;
                    var centro_utilidad = documento_temporal.rows[0].centro_utilidad;
                    var bodega = documento_temporal.rows[0].bodega;

                    return await this.dsbsQry.consultarDetalleMovimientoBodegaTemporal(obj.doc_tmp_id, obj.usuarioId)
                        .then(async detalle_documento_temporal => {
                            if (!detalle_documento_temporal?.length) {

                                throw "Se ha generado un error o el documento está vacío...";
                            } else {

                                documento['detalle'] = detalle_documento_temporal;
                                return await this.dsbsQry.obtener_numeracion_documento(empresa_id, documento_id)
                                    .then(async numeracion_documento => {

                                        if (numeracion_documento.rows.length <= 0) {
                                            throw "no se ha podido obtener el numero de documento.";
                                        } else {

                                            documento['numero_documento'] = numeracion_documento.rows[0];
                                            return await this.dsbsQry.actualizar_numeracion_documento(empresa_id, documento_id, trx)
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

                                                        return await this.dsbsQry.ingresar_movimiento_bodega(documento_id, empresa_id, centro_utilidad, bodega, prefijo_documento, numeracion_documento, observacion, obj.usuarioId, trx)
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

    async eliminarGetDocTemporal(obj: any) {
        // let trx = await this.dsbsQry.knex.transaction();
        // glob.trx = trx;
        let trx = await this.Global.crearTrx();
        try {

            await this.dsbsQry.eliminarDocumentoTemporal_d(obj, trx);
            await this.dsbsQry.eliminarMovimientoConceptoEgreso(obj, trx);
            await this.dsbsQry.deleteDocumentoTemporal(obj, trx);
            trx.commit();
            return false;
        } catch (error) {
            trx.rollback();
            console.log("\n\n\n\n\n\n\n error ---- >>> ", error);
            throw error;
        }

    }



    async agregarMovimientoConceptoEgreso(parametros, transaction = null) {

        // let trx = (transaction ? transaction : await this.dsbsQry.knex.transaction());
        // glob.trx = trx;
        let trx = await this.Global.crearTrx(transaction);
        var movimiento_conceptos_egresos_agregado = this.dsbsQry.agregarMovimientoConceptoEgreso(parametros, trx)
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
        // let trx = (transaction ? transaction : await this.dsbsQry.knex.transaction());
        // glob.trx = trx;
        let trx = await this.Global.crearTrx(transaction);
        var documento_d_agregado = this.dsbsQry.agregardocumento_d(paramatros, trx)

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
        // let trx = (transaction ? transaction : await this.dsbsQry.knex.transaction());
        // glob.trx = trx;
        let trx = await this.Global.crearTrx(transaction);
        var eliminar_movimiento_concepto_egreso = this.dsbsQry.eliminarMovimientoConceptoEgreso(paramatros, trx)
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
        // let trx = (transaction ? transaction : await this.dsbsQry.knex.transaction());
        // glob.trx = trx;
        let trx = await this.Global.crearTrx(transaction);
        var eliminar_documento_d = this.dsbsQry.eliminarDocumentoTemporal_d(paramatros, trx)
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
        var documento = this.dsbsQry.getDoc(parametros).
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

    // async consultar_detalle_documento(parametros) {
    //   var documento_detalle = this.dsbsQry.consultar_detalle_documento(parametros).
    //     then(detalle_doc => {
    //       console.log("veamos que hay en doc >>>>>>>>>>>>>>>>>>> ", detalle_doc);

    //       if (detalle_doc.rowCount <= 0 || detalle_doc.payload <= 0) {
    //         throw "Error al obtener el detalle del documento .";
    //       } else if (detalle_doc.error) {
    //         throw detalle_doc;
    //       } else {
    //         return detalle_doc;
    //       }
    //     })
    //   return documento_detalle;
    // }

    async listarClienteId(parametros) {
        var cliente_id = this.dsbsQry.listarClienteId(parametros).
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
        let valorTotalDoc = 0;
        let documento_cabecera: any = await this.getDoc(parametros);
        var documento_detalle = await this.dsbsQry.consultar_detalle_documento(parametros);
        var complementos = null;

        if (parametros.tipo_doc_bodega_id == 'E003') {
            if (parametros.tipo_pdf == 'GENERAL') {
                formatoDocumentoPdf = 'documentoE003.html'
            } else {
                formatoDocumentoPdf = parametros.tipo_pdf + '.html'
            }
            complementos = await this.pdFdocumentoE003(documento_detalle, parametros);
        } else if (parametros.tipo_doc_bodega_id == 'I003') {
            if (parametros.tipo_pdf == 'GENERAL') {
                formatoDocumentoPdf = 'documentoI003.html'
            } else {
                formatoDocumentoPdf = parametros.tipo_pdf + '.html'
            }
            complementos = await this.pdFdocumentoI003(documento_detalle, parametros);
        } else if (parametros.tipo_doc_bodega_id == 'E007') {
            formatoDocumentoPdf = 'documentoE007.html'
            complementos = await this.pdFdocumentoEgreso(parametros);
        }
        else if (parametros.tipo_doc_bodega_id == 'I007') {
            formatoDocumentoPdf = 'documentoI007.html'
        }
        else if (parametros.tipo_doc_bodega_id == 'E009') {
            formatoDocumentoPdf = 'documentoE009.html'
        }
        else if (parametros.tipo_doc_bodega_id == 'I012') {
            documento_detalle.forEach(item => {
                valorTotalDoc += parseFloat(item.valor_total_producto);
            })
            formatoDocumentoPdf = 'documentoI012.html'
            complementos = await this.complementosPdfI012({ total_costo: documento_cabecera.payload[0].total_costo, ...parametros });
        }
        else if (parametros.tipo_doc_bodega_id == 'I014') {
            complementos = await this.complementosPdfI012({ total_costo: documento_cabecera.payload[0].total_costo, ...parametros });
            complementos['num_remision'] = complementos['num_factura']
            formatoDocumentoPdf = 'documentoI014.html';

        } else if (parametros.tipo_doc_bodega_id == 'E017') {
            complementos = await this.complementosPdfE017(parametros);
            formatoDocumentoPdf = 'documentoE017.html';
        } else if (parametros.tipo_doc_bodega_id == 'I011') {
            formatoDocumentoPdf = 'documentoI011.html';
            documento_cabecera.payload[0]['edb_id'] = parametros.prefijo_doc_cliente + " " + parametros.numero_doc_cliente;
        } else if (parametros.tipo_doc_bodega_id == 'I002') {
            formatoDocumentoPdf = 'documentoI002.html'
            Object.assign(parametros, { 'prefijoDocumento': parametros.prefijo, 'numeracionDocumento': parametros.numero })
            documento_detalle = await this.dsbsQry.consultar_detalle_documento_despacho(parametros);
            // var orden  = await this.dsbsQry.ordenTercero(parametros);
            // var impuestos  = await this.dsbsQry.ordenTercero(parametros);
            // complementos = {orden}

            complementos = await this.complementosPdfI002(documento_detalle, parametros, documento_cabecera.payload[0]);

        } else if (parametros.tipo_doc_bodega_id == 'T001') {
            formatoDocumentoPdf = 'documentoT001.html'
            complementos = await this.pdFdocumentoT001(documento_detalle, parametros);
        } else if (parametros.tipo_doc_bodega_id == 'I008') {
            formatoDocumentoPdf = 'documentoI008.html'
            complementos = await this.complementosPdfI008(parametros)
        } else if (parametros.tipo_doc_bodega_id == 'I015') {
            formatoDocumentoPdf = 'documentoI015.html'
            complementos = await this.complementosPdfI015(documento_detalle, parametros);
            // console.log("complementos >>>> ", complementos);
            documento_cabecera.payload[0]['farmaciaD'] = complementos[0]['bodega_descripcion']
            documento_cabecera.payload[0]['numeroEtf'] = parametros.prefijo_doc_cliente + " - " + parametros.numero_doc_cliente;

        } else {
            throw { msg: `El documento ${parametros.tipo_doc_bodega_id} no se ecuentra parametrizado.` }
        }

        if (documento_cabecera.rowCount <= 0 || documento_cabecera.payload <= 0) { throw "Error al obtener el documento ."; }
        if (documento_cabecera.error) { throw documento_cabecera; }
        // if (documento_detalle.rowCount <= 0 || documento_detalle.payload <= 0) { throw "Error al obtener el detalle documento ."; }
        // if (documento_detalle.error) { throw documento_detalle; }

        var documento = {
            'cabecera': documento_cabecera.payload[0],
            'detalle': documento_detalle,
            'footerr': {
                nombreUsuario: parametros.nombreUsuario,
                fechaActual: this.Global.dateFrmt2(new Date()),
            }
        }

        documento.cabecera.fecha_registro = this.Global.dateFrmt2(documento.cabecera.fecha_registro)
        documento.cabecera = { ...documento['cabecera'], ...complementos };
        if(valorTotalDoc > 0){
            documento.cabecera.valorTotal = valorTotalDoc;
        }

        // console.log("complementos -->>  ", complementos);
        // console.log("el documento total es >>>> ", JSON.stringify(documento));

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
            throw error;

        }

    }



    async pdFdocumentoEgreso(parametros) {
        var resultado = {};
        let listarClienteId: any = await this.listarClienteId(parametros);
        let egreso: any = await this.dsbsQry.listarEgresos(parametros.tipoEngreso);

        resultado['tipoEngreso'] = egreso.rows[0];
        resultado['cliente'] = listarClienteId[0].tipo_id_tercero + " " + listarClienteId[0].tercero_id + ": " + listarClienteId[0].nombre_tercero;
        return resultado;
    }

    async pdFdocumentoE003(detalle, parametros) {

        var resultado = {};
        let lengthDatos = detalle.length
        let producto
        let count = 0
        let detalles = await this.e003Query().getDocumentoAjuste(parametros)
        var tipoLogo = parametros.tipo_pdf == 'GCF_FT_57_V1'
            ? (detalles[0].empresa_id == 'EC' || detalles[0].empresa_id == 'FD'
                ? "logoCosmitetInformes"
                : "logoDuanaInformes")
            : "logoDuanaInformes";
        let logo = await this.Global.imgageToBase64(process.cwd() + `/src/assets/img/${tipoLogo}.png`);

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
            valorRetFte: 0,
            total_cantidades: 0,
            total_costos: 0,
            total_valores_unitarios: 0
        };

        while (count < lengthDatos) {
            producto = detalle[count]
            valores.valorTotal += parseFloat(producto.total_costo);
            valores.porc_iva = (producto.porcentaje_gravamen / 100) + 1;
            valores.ValorSubTotal = (producto.total_costo / valores.porc_iva);
            valores.IvaProducto = producto.total_costo - valores.ValorSubTotal;
            valores.IvaTotal = valores.IvaTotal + (valores.IvaProducto);
            valores.subtotal += valores.ValorSubTotal;
            valores.total = ((((valores.subtotal + valores.IvaTotal) - valores.valorRetFte) - valores.valorRetIca) - valores.valorRetIva);
            valores.total_cantidades += producto.cantidad
            valores.total_costos += producto.total_costo
            valores.total_valores_unitarios += producto.valor_unitario

            count++
        }

        resultado['fecha_selectivo'] = detalles[0].fecha_selectivo;
        resultado['coordinador_auxiliar'] = detalles[0].coordinador_auxiliar;
        resultado['establecimiento'] = detalles[0].establecimiento;
        resultado['control_interno'] = detalles[0].control_interno;
        resultado['impuestos'] = valores;
        resultado['bodega'] = detalles[0].bodega;
        resultado['farmacia'] = detalles[0].farmacia;
        resultado['logo'] = logo;
        resultado['tipo_diferencia'] = 'F';

        return resultado;
    }

    async pdFdocumentoI003(detalle, parametros) {
        var resultado = {};
        let lengthDatos = detalle.length
        let producto
        let count = 0
        let detalles = await this.i003Query().getDocumentoAjuste(parametros)
        var tipoLogo = parametros.tipo_pdf == 'GCF_FT_57_V1'
            ? (detalles[0].empresa_id == 'EC' || detalles[0].empresa_id == 'FD'
                ? "logoCosmitetInformes"
                : "logoDuanaInformes")
            : "logoDuanaInformes";
        let logo = await this.Global.imgageToBase64(process.cwd() + `/src/assets/img/${tipoLogo}.png`);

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
            valorRetFte: 0,
            total_cantidades: 0,
            total_costos: 0,
            total_valores_unitarios: 0
        };

        while (count < lengthDatos) {
            producto = detalle[count]
            valores.valorTotal += parseFloat(producto.total_costo);
            valores.porc_iva = (producto.porcentaje_gravamen / 100) + 1;
            valores.ValorSubTotal = (producto.total_costo / valores.porc_iva);
            valores.IvaProducto = producto.total_costo - valores.ValorSubTotal;
            valores.IvaTotal = valores.IvaTotal + (valores.IvaProducto);
            valores.subtotal += valores.ValorSubTotal;
            valores.total = ((((valores.subtotal + valores.IvaTotal) - valores.valorRetFte) - valores.valorRetIca) - valores.valorRetIva);
            valores.total_cantidades += producto.cantidad
            valores.total_costos += producto.total_costo
            valores.total_valores_unitarios += producto.valor_unitario
            count++
        }

        resultado['fecha_selectivo'] = detalles[0].fecha_selectivo;
        resultado['coordinador_auxiliar'] = detalles[0].coordinador_auxiliar;
        resultado['establecimiento'] = detalles[0].establecimiento;
        resultado['control_interno'] = detalles[0].control_interno;
        resultado['impuestos'] = valores;
        resultado['bodega'] = detalles[0].bodega;
        resultado['farmacia'] = detalles[0].farmacia;
        resultado['logo'] = logo;
        resultado['tipo_diferencia'] = 'S';

        return resultado;
    }

    async pdFdocumentoT001(detalle, parametros) {
        var resultado = {};
        let lengthDatos = detalle.length
        let producto
        let count = 0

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

        while (count < lengthDatos) {
            producto = detalle[count]
            valores.valorTotal += parseFloat(producto.total_costo);
            valores.porc_iva = (producto.porcentaje_gravamen / 100) + 1;
            valores.ValorSubTotal = (producto.total_costo / valores.porc_iva);
            valores.IvaProducto = producto.total_costo - valores.ValorSubTotal;
            valores.IvaTotal = valores.IvaTotal + (valores.IvaProducto);
            valores.subtotal += valores.ValorSubTotal;
            valores.total = ((((valores.subtotal + valores.IvaTotal) - valores.valorRetFte) - valores.valorRetIca) - valores.valorRetIva);
            count++
        }

        resultado['impuestos'] = valores;

        return resultado;
    }

    async complementosPdfI012(parametros) {

        // var obj = {
        //     esTemporal: true,
        //     prefijo: parametros.prefijo,
        //     factura_fiscal: parametros.numero
        // }

        var resultado = {};
        let listarClienteId: any = await this.listarClienteId(parametros);
        // let factura: any = await this.i012Query().listarFacturas(obj);

        resultado['valorTotal'] = parseFloat(parametros.total_costo).toFixed(2);
        resultado['cliente'] = listarClienteId[0].tipo_id_tercero + " " + listarClienteId[0].tercero_id + ": " + listarClienteId[0].nombre_tercero;
        resultado['num_factura'] = parametros.prefijo_doc_cliente + " - " + parametros.numero_doc_cliente;
        return resultado;
    }

    async complementosPdfE017(parametros) {
        var resultado = {};
        let movimientoTraslado: any = await this.e017Query().consultarCabeceraMovimientoTraslado({ prefijo: parametros.prefijo, numero: parametros.numero });
        console.log("movimientoTraslado >>>>>>>>>>>>>>> ", movimientoTraslado);
        resultado['farmaciaD'] = movimientoTraslado[0].descripcion;
        return resultado;

    }

    async complementosPdfI008(parametros) {
        console.log('ESTOS SON LOS PARAMETROS Y DONDE ESTA FALLANDO', parametros)
        let tabla_1 = ''
        if (parametros.empresa_id == '17') {
            tabla_1 = 'inv_bodegas_movimiento_ingresosdespachos_clientes';
        } else {
            tabla_1 = 'inv_bodegas_movimiento_ingresosdespachos_farmacias';
        }
        parametros.tabla_1 = tabla_1

        let efc: any = (await this.i008Query().consultarEfc(parametros))[0]

        parametros.prefijo_despacho = efc.prefijo_despacho
        parametros.numero_despacho = efc.numero_despacho

        let bodega_origen: any = (await this.i008Query().consultarBodegaOrigen(parametros))[0]
        let resultado = {
            bodega_origen: bodega_origen.descripcion,
            pedido: bodega_origen.pedido,
            numeroEfc: efc.prefijo_despacho + " - " + efc.numero_despacho
        }
        return resultado;
    }

    async complementosPdfI002(detalle, parametros, cabecera) {

        var orden = await this.dsbsQry.ordenTercero(parametros);
        let impuesto = await this.dsbsQry.listarParametrosRetencion(parametros);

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

        let impuestos = await this.__impuestos(detalle, impuesto[0], valores, cabecera)

        var resultado = { orden: orden[0], impuestos: impuestos[0] }

        return resultado;
    }



    async complementosPdfI015(parametros, completemento) {

        var obj = {
            empresaId: (completemento.empresa_id) ? completemento.empresa_id : completemento.empresaId,
            prefijoDocumento: completemento.prefijo_doc_cliente,
            numeracionDocumento: completemento.numero_doc_cliente,
        }
        var resultado = await this.dsbsQry.complementosPdfI015(obj);
        return resultado;
    }

    async crearHtmlAutorizacion(parametros) {
        console.log("parametros >>>< ", parametros);

        parametros.empresa_id = (parametros.empresa_id) ? parametros.empresa_id : parametros.empresaId;
        let documento_cabecera: any = (await this.getDoc(parametros)).payload;
        let autorizacionIngreso: any = await this.dsbsQry.consultarAutorizacionesIngreso(parametros);
        let autorizacionProveedor: any = await this.dsbsQry.consultarAutorizacionesProveedor(parametros);

        const fechas = new Date();
        const formato = 'dd-MM-yyyy';
        const today = format(fechas, formato);
        documento_cabecera[0]['usuario'] = parametros.usuarioId;
        documento_cabecera[0]['usuarioNombre'] = parametros.nombreUsuario;
        documento_cabecera[0]['fechaActual'] = today;


        if (autorizacionIngreso.length > 0) {


            var documento = {
                'cabecera': documento_cabecera[0],
                'detalle': autorizacionIngreso,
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
            throw { msg: 'NO TIENE PRODUCTOS AUTORIZADOS' };
        }
    }

    async imprimirTorre(parametros: any) {
        let documento_cabecera: any = (await this.getDoc(parametros)).payload;
        let torre: any = await this.dsbsQry.consultar_torre_documento(parametros);

        const formato = 'dd-MM-yyyy HH:mm:ss';
        documento_cabecera[0].fecha_registro = format(documento_cabecera[0].fecha_registro, formato);
        documento_cabecera[0]['edb_id'] = parametros.prefijoFactura + " " + parametros.numeroFactura;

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
        let response = await this.dsbsQry.isExistenciaEnBodegaDestino(obj)
        if (response.length > 0) {
            await this.dsbsQry.insertItemFOC(obj)
            return { error: false, payload: '1' }
        } else {
            return { error: false, payload: '2' }
        }
    }

    async deleteItemProducto(obj: any) {
        // let trx = await this.dsbsQry.knex.transaction();
        // glob.trx = trx;
        let trx = await this.Global.crearTrx();
        await this.dsbsQry.deleteProductoMovTem(obj, trx)
        await this.dsbsQry.deleteItemProductoFOC(obj, trx)
        trx.commit();
        return false
    }

    async deleteGetDocTemp(obj: any) {
        // let trx = await this.dsbsQry.knex.transaction();
        // glob.trx = trx;
        let trx = await this.Global.crearTrx();
        await this.deleteItemProducto(obj)
        await this.dsbsQry.deleteDocTemporal(obj, trx)
        trx.commit();
        return false
    }

    async newDocTempI002(obj: any) {
        // let trx = await this.dsbsQry.knex.transaction();
        // glob.trx = trx;

        let dias_venc;
        let response = await this.dsbsQry.obtenerDiasVencimiento(obj)
        dias_venc = response.length ? response[0].valor : 45;
        let trx = await this.Global.crearTrx();
        let result = await this.dsbsQry.newDocTemp(obj, trx)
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
        await this.dsbsQry.updateMovimientoBodegaTemp(datos, trx)
        await this.dsbsQry.I002InsertBodegasMovimientoOrdenesCompraTmp(datos, trx)
        trx.commit();
        return false
    }

    async addItemDocTemporalI002(obj: any) {
        // let trx = await this.dsbsQry.knex.transaction();
        // glob.trx = trx;
        let bodega = '';
        if (obj.prefijo !== '') {
            bodega = obj.prefijo;
        }

        let result = await this.dsbsQry.isExistenciaBodega(obj)

        if (result.length === 0) {
            throw { error: true, msg: "EL producto " + obj.codProucto + " no esta relacionado en existencias_bodega." };
        } else {
            obj.empresaId = (bodega !== '' && bodega !== undefined) ? '03' : result[0].empresa_id;
            obj.centroUtilidad = (bodega !== '' && bodega !== undefined) ? '1 ' : result[0].centro_utilidad;
            obj.bodega = (bodega !== '' && bodega !== undefined) ? bodega : result[0].bodega;

            let resultB = await this.dsbsQry.isBodegaDestino(obj)
            if (resultB.length !== 0) {
                obj.bodegaDestino = resultB[0].bodega_destino;
                // return G.Q.nfcall(__traslado,that,parametros);
            } else {
                // await this.ordenesComprasQuery.insertarBodegaMovimientoTmpProducto(obj, trx)
                await this.ordenesComprasQuery.insertarBodegaMovimientoTmpProducto(obj)
                // trx.commit();
                return false
            }
        }
    }

    async integracionDocumentoDespachoAlba(obj: any, trxn = null) {
        let config = CLIENTES_ESPECIALES_SINCRONIZACION[`${obj.tipo_id_tercero}-${obj.tercero_id}`];
        if (!config) throw { msg: `El tercero ${obj.tipo_id_tercero}-${obj.tercero_id} no ha sido identificado` }
        let productos = await this.e008Hlp().e008Qry.detalleDocumentoAuditado(obj);
        await this.isExistenciaBodega({ ...obj, productos });
        let trx = await this.Global.crearTrx(trxn);
        let data = {
            tipo_id_tercero: obj.tipo_id_tercero,
            tercero_id: obj.tercero_id,
            documento_compra: obj.documento_compra,
            observacion: `Pedido #${obj.documento_compra}`,
            fecha_doc_compra: '',
            usuario_id: 0,
            bodega_documento_id: config.bodegaDocumentoId
        };
        let newDoc = await this.newDocTemporalAlba(data, trx);
        console.log('productos :::::::::::::::::', productos);
        console.log('newDoc :::::::::::::::::', newDoc);
        for (const producto of productos) {
            let totalIva = ((producto.total_costo) * parseFloat(producto.porcentaje_gravamen) / 100);
            await this.addItemDocTemporalGlobal({
                ...data,
                doc_tmp_id: newDoc.doc_tmp_id,
                codigo_producto: producto.codigo_producto,
                porcentaje_gravamen: producto.porcentaje_gravamen,
                total_costo: producto.total_costo + totalIva,
                fecha_vencimiento: producto.fecha_vencimiento,
                lote: producto.lote,
                localizacion: 1,
                cantidad: parseInt(producto.cantidad_recibida),
                total_costo_ped: producto.valor_unitario,
                valor_unitario: producto.valor_unitario,
                item_id_compras: null

            }, trx);
        }
        await trx.commit()
        return { docTmpId: newDoc.doc_tmp_id };
    }



    async addItemDocTemporalGlobal(obj: any, trxn = null) {


        let bodega = '';
        if (obj.prefijo !== '') {
            bodega = obj.prefijo;
        }

        let parametros = {
            usuarioId: obj.usuario_id,
            docTmpId: obj.doc_tmp_id,
            codProducto: obj.codigo_producto,
            cantidad: obj.cantidad,
            porcentajeGravamen: obj.porcentaje_gravamen,
            totalCosto: obj.total_costo,
            fechaVencimiento: obj.fecha_vencimiento,
            lote: obj.lote,
            localProd: obj.localizacion,
            totalCostoPed: obj.total_costo_ped,
            valorUnitario: obj.valor_unitario,
            itemIdCompras: obj.item_id_compras,
            validaTipoDocTmp: obj.validaTipoDocTmp
        };

        let result = await this.dsbsQry.isExistenciaBodega2(parametros, trxn)

        if (result.length === 0) {
            if (trxn) trxn.rollback();
            throw { error: true, msg: "EL producto " + parametros.codProducto + " no esta relacionado en existencias_bodega." };
        } else {
            parametros['empresa'] = (bodega !== '' && bodega !== undefined) ? '03' : result[0].empresa_id;
            parametros['centroUtilidad'] = (bodega !== '' && bodega !== undefined) ? '1 ' : result[0].centro_utilidad;
            parametros['bodega'] = (bodega !== '' && bodega !== undefined) ? bodega : result[0].bodega;

            let resultB = await this.dsbsQry.isBodegaDestino(parametros, trxn)
            // let trx = trxn ? trxn : await this.dsbsQry.knex.transaction();
            // glob.trx = trx;
            let trx = await this.Global.crearTrx(trxn);
            if (resultB.length !== 0) {
                parametros['bodegaDestino'] = resultB[0].bodega_destino;
                await this.__traslado(parametros, trx)
            }

            let resultInsertaDetalle = await this.dsbsQry.ingresarBodegaMovimientoTmpProducto(parametros, trx)

            // if(!trxn) trx.rollback();
            if (!trxn) trx.commit();

            return resultInsertaDetalle
        }
    }

    async __traslado(parametros, trx) {
        var dBodega;
        var dProducto;

        let result = await this.dsbsQry.isTrasladosTmp(parametros)

        if (result.length == 0) {
            throw { msg: "EL producto " + parametros.codigo_producto + " no esta relacionado en existencias_bodega." }
        } else {
            dBodega = result[0].dBodega;
            dProducto = result[0].dProducto;

            let resultE = await this.dsbsQry.isExistenciaEnBodega(parametros)
            if (resultE.codigo_producto === '') {
                throw { msg: "EL PRODUCTO:" + parametros.codigo_producto + " - " + dProducto + " NO EXISTE EN BODEGA: " + dBodega, status: 403 };
            }
            return
        }
    }

    async eliminarProductoMovimientoBodegaTemporal(obj: any) {
        // let trx = await this.dsbsQry.knex.transaction();
        // glob.trx = trx;
        let trx = await this.Global.crearTrx();
        console.log("eliminarProductoMovimientoBodegaTemporal helper -------------------------- ", obj);

        await this.dsbsQry.deleteProductoMovTem(obj, trx)
        let paramteros = {
            itemId: obj.itemId,
            tipoDelete: 0
        }
        await this.dsbsQry.deleteItemProductoFOC(paramteros, trx)
        trx.commit();
        return false
    }

    async execCrearDocumento(obj: any, trxn = null) {
        console.log('obj :::::::::::::::::', obj);
        // let trx = trxn ? trxn : await this.dsbsQry.knex.transaction();
        // glob.trx = trx
        let trx = await this.Global.crearTrx(trxn);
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

        let resultadoRowOc = await this.ordenesComprasQuery.raw_detalle_orden_compra(obj, trxn)
        console.log('resultadoRowOc ::::::::::::::::::::::::', resultadoRowOc);
        detalleOc = resultadoRowOc[0]
        if (detalleOc.length) { trx.rollback(); throw { msg: 'Error al consultar raw_detalle_orden_compra' } }

        let result = await this._crearDocumento(obj, trx)
        if (obj.empresaId != result.empresaId) throw { msg: 'La empresa no corresponde' };
        parametros.empresaId = result.empresaId;
        parametros.empresa_id = result.empresaId;
        parametros.prefijoDocumento = result.prefijoDocumento;
        parametros.prefijo = result.prefijoDocumento;
        parametros.numeracionDocumento = result.numeracionDocumento;
        parametros.numero = result.numeracionDocumento;
        parametros.ordenPedidoId = obj.ordenPedidoId;
        parametros.usuarioId = obj.usuarioId;
        parametros.docTempId = obj.docTempId;
        parametros.docTmpId = obj.docTempId;
        parametros.serverUrl = obj.serverUrl;

        let result2 = await this.dsbsQry.listarGetDocTemporal(parametros, trxn)


        if (!result2.length) { trx.rollback(); throw { msg: 'Error al consultar listarGetDocTemporal' }; }
        else {
            docTemporal = result2;
            parametros.contrato_id_legalizacion = docTemporal[0].contrato_id_legalizacion;
            parametros.ped_farmacia = docTemporal[0].ped_farmacia;

            await this.dsbsQry.agregarBodegasMovimientoOrdenesCompras(parametros, trx)
        }

        if (docTemporal[0].tipo_ingreso == 2)
            result3 = await this.__generarCotizacionAutomaticaIngreso(docTemporal[0], trx)
        if (docTemporal[0].tipo_ingreso == 3) {
            if (docTemporal[0].multiple && (!obj.bodegas_pedidos || !obj.bodegas_pedidos.length)) { trx.rollback(); throw { msg: 'Error al las bodegas pedidos' }; }
            else
                docTemporal[0].bodegas_pedidos = obj.bodegas_pedidos;
            result3 = await this.__generarPedidoFarmaciaAutomaticoIngreso(docTemporal[0], obj.tipoPedido, trx)
            console.log("result3 ---------------------- ", result3);

            //result3 = return G.Q.nfcall(__generarPedidoFarmaciaAutomaticoIngreso,that , {...docTemporal[0]}, transaccion);
        }


        if (docTemporal[0].tipo_ingreso == 2) {
            if (result3.length <= 0) { trx.rollback(); throw { msg: 'Error al crear la cotizacion' }; }

            docTemporal[0].numero_cotizacion = result3.numero_cotizacion;
        }
        if (docTemporal[0].tipo_ingreso == 3) {
            if (result3 <= 0) { trx.rollback(); throw { msg: 'Error al insertar el detalle del termporal farmacia' }; }

            docTemporal[0].temporalFarmacia = true;
        }



        // result3 = docTemporal;
        const verificarICD = parametros.prefijoDocumento == "ICD";
        parametros.porcentaje_rtf = result2[0].porcentaje_rtf;
        parametros.porcentaje_ica = result2[0].porcentaje_ica;
        parametros.porcentaje_cree = 0;
        parametros.porcentaje_reteiva = (verificarICD) ? 0 : result2[0].porcentaje_reteiva;

        await this.dsbsQry.updateInvBodegasMovimiento(parametros, trx)

        await this.dsbsQry.eliminarOrdenPedidoProductosFoc(parametros, trx)

        let result4 = await this.dsbsQry.listarGetItemsDocTemporal(parametros, trx)

        let resultadoProducto = result4;

        await this.dsbsQry.eliminarDetalleMovimientoBodegaTemporal(obj.docTempId, obj.usuarioId, trx)
        let result6 = await this.dsbsQry.listarDocumentoTempIngresoCompras(parametros, trx)
        console.log('result6 ::::::::::::', result6);
        await this.dsbsQry.deleteDocTemporal(parametros, trx)
        await this.dsbsQry.fecha_ingreso_orden_compra(parametros, trx)

        let result5 = await this.__modificarComprasOrdenesPedidosDetalle(0, resultadoProducto, 0, trx)


        comprasTemporal = result6[0];
        result6[0].prefijo = parametros.prefijoDocumento;
        result6[0].numero = parametros.numeracionDocumento;

        let result7 = await this.dsbsQry.insertarRecepcionParcialCabecera(result6[0], trx)

        console.log("result7 listarIngresosAutorizados helper -------------------------------- ", result7);
        resultadoProducto.recepcion_parcial_id = result7[0].recepcion_parcial_id;

        let result8 = await this.__insertarRecepcionParcialDetalle(resultadoProducto, trx)
        // throw { msg: 'Forzado!!!!!!!!!!!!!' };

        await this.__costo_utlima_compra_Duana_Cosmitet(result6[0].prefijo, result6[0].numero, parametros.empresaId, trx)

        let result9 = await this.dsbsQry.listarIngresosAutorizados(comprasTemporal)


        if (result9.length >= 1) {
            result9.prefijo = parametros.prefijoDocumento;
            result9.numero = parametros.numeracionDocumento;

            let resultIngresoAutori = await this.__ingresoAutorizacion(result9, trx)
        }


        let resultDespacho = await this.dsbsQry.consultar_detalle_documento_despacho_trx(parametros.numeracionDocumento, parametros.prefijoDocumento, parametros.empresaId, trx)
        if (!obj.esMultiple) {
            const uniqueSet = new Set();
            const uniqueProd = resultDespacho.filter(obj => {
                const compositeKey = `${obj.codigo_producto}-${obj.lote}-${obj.cantidad}-${obj.fecha_vencimiento}`;
                if (!uniqueSet.has(compositeKey)) {
                    uniqueSet.add(compositeKey);
                    return false;
                }
                return true;
            });
            if (uniqueProd.length) { trx.rollback(); throw { msg: `El producto ${uniqueProd[0].codigo_producto} ${uniqueProd[0].lote} ${uniqueProd[0].fecha_vencimiento} se enuentra duplicado en el ingreso` }; }
        }




        detalleMovimineto = resultDespacho
        if (!detalleMovimineto.length) { trx.rollback(); throw { msg: 'Error al consultar el detalle del documento' }; }
        let resultProducIngresado = await this.dsbsQry.productos_ingreso_ingreso_orden_compra(obj.ordenPedidoId)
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
            if (item.numero_unidades < cnt)
                errorMsg = `El producto ${item.codigo_producto}, supera la cantidad solicitada por ${cnt - item.numero_unidades}`;
        });
        if (errorMsg) { trx.rollback(); throw { msg: errorMsg }; }

        if (!trxn) trx.commit();

        let result10 = await this.dsbsQry.getDoc(parametros, trxn);
        cabecera = result10.payload[0];

        let result11 = await this.dsbsQry.consultar_detalle_documento_despacho(parametros, trxn)
        detalle = result11;

        let result12 = await this.dsbsQry.ordenTercero(parametros, trxn)
        consulta = result12;



        let result13 = await this.dsbsQry.listarParametrosRetencion(parametros)
        console.log("result13 ----------------------------- ", result13);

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

        let result14 = await this.__impuestos(detalle, impuesto[0], valores, cabecera, trx);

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

            let responsePdf: any = await this.__generarPdf({
                name: 'documentoI002',
                serverUrl: parametros.serverUrl,
                cabecera: result10.payload[0],
                detalle: detalle,
                orden: consulta[0],
                impresion: impresion,
                impuestos: result14[0],
                archivoHtml: 'documentoI002_2.html',
                reporte: 'documentoI002',
                data: parametros,
                footerr: {
                    nombreUsuario: obj.nombreUsuario,
                    fechaActual: this.Global.dateFrmt2(new Date()),
                }
            })
            let response = responsePdf.payload;
            // trx.commit();
            response.numero_cotizacion = docTemporal[0].numero_cotizacion
            response.temporalFarmacia = docTemporal[0].temporalFarmacia

            response.prefijo = parametros.prefijoDocumento;
            response.numero = parametros.numeracionDocumento;



            Object.assign(response, { recepcion_parcial_id: resultadoProducto.recepcion_parcial_id });
            Object.assign(response, { numero_cotizacion: docTemporal[0].numero_cotizacion });
            Object.assign(response, { temporalFarmacia: docTemporal[0].temporalFarmacia });
            return response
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

    async _crearDocumento(obj: any, trx = null) {
        // let trx = await this.dsbsQry.knex.transaction();

        let documento_temporal = await this.dsbsQry.__consultarDocumentoBodegaTemporal(obj, trx)
        // console.log('documento_temporal ::::::::::', documento_temporal);

        var documento_id = documento_temporal.documento_id;
        var doc_tmp_id = documento_temporal.doc_tmp_id;
        var empresa_id = documento_temporal.empresa_id;
        var centro_utilidad = documento_temporal.centro_utilidad;
        var bodega = documento_temporal.bodega;

        let detalle_documento_temporal = await this.dsbsQry.__consultarDetalleMovimientoBodegaTemporal(obj, trx);
        // console.log('detalle_documento_temporal ::::::::::', detalle_documento_temporal);
        if (!detalle_documento_temporal.length) throw { msg: 'El detalle del documento esta vacio' }
        let numeracion = await this.dsbsQry.__obtenerNumeracionDocumento(empresa_id, documento_id, trx)

        console.log('numeracion ::::::::::', numeracion);

        let resulUpdate = await this.dsbsQry.__actualizarNumeracion(empresa_id, documento_id, trx)
        console.log('numeracion update ::::::::::', resulUpdate);



        var prefijo_documento = numeracion[0].prefijo;
        var numeracion_documento = numeracion[0].numeracion;
        var observacion = documento_temporal.observacion;
        let usuarioAuditor = obj.usuarioAuditor || obj.usuarioId;
        await this.dsbsQry.__ingresarMovimientoBodega(documento_id, empresa_id, centro_utilidad, bodega, prefijo_documento, numeracion_documento, observacion, usuarioAuditor, trx)
        await this.dsbsQry.__ingresarDetalleMovimientoBodega(doc_tmp_id, obj.usuarioId, empresa_id, prefijo_documento, numeracion_documento, trx)

        // trx.commit();
        return { empresaId: empresa_id, prefijoDocumento: prefijo_documento, numeracionDocumento: numeracion_documento, nombreUsuario: documento_temporal.nombre_usuario, docTmp: documento_temporal, detalledocTmp: detalle_documento_temporal};
    }

    async __costo_utlima_compra_Duana_Cosmitet(prefijo_documento: any, numeracion_documento: any, empresa_id: any, transaccion = null) {
        var proveedor = await this.dsbsQry.validar_provedor_Ingreso(prefijo_documento, numeracion_documento, empresa_id, transaccion)

        if ((proveedor.length == 0) || (proveedor[0].tercero_id != '830.080.649' && proveedor[0].tercero_id != '830080649' && proveedor[0].tercero_id != '830023202')) {
            return true;
        }
        var productos = await this.dsbsQry.get_productos_bodegas_documento_detalle(prefijo_documento, numeracion_documento, transaccion)

        await this.__update_costo_ultima_compra(productos, transaccion)

        return true;
    }

    async __update_costo_ultima_compra(productos, transaccion) {
        var sql = ``;

        for (const producto of productos) {

            sql = await this.dsbsQry.update_costo_ultima_compra(producto.empresa_id, producto.codigo_producto, false, sql, transaccion);
        }

        await this.dsbsQry.update_costo_ultima_compra(null, null, true, sql, transaccion);

        return true;
    }

    async listarDocumetosGenerados_I011(obj) {

        let listaDocumetosGenerados = await this.dsbsQry.listarDocumetosGenerados(obj);


        for (const documento of listaDocumetosGenerados) {
            let torre = await this.dsbsQry.listarTorres(documento);
            documento['torres'] = torre;
        };
        // console.log("veamos el resultado en listaDocumetosGenerados >>>> ", listaDocumetosGenerados);

        return listaDocumetosGenerados;

    }

    async __generarCotizacionAutomaticaIngreso(obj, trx) {

        let result = await this.dsbsQry.insertarCabeceraCotizacionIngreso(obj, trx)

        if (!result.length)
            throw 'Se presento un error insertarCabeceraCotizacionIngreso';
        else {
            obj.numero_cotizacion = result[0].pedido_cliente_id_tmp;
            await this.dsbsQry.insertarDestalleCotizacionIngreso(obj, trx)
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

            let result = await this.dsbsQry.updateComprasOrdenesPedidosDetalle(productos, transaccion)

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

            let result = await this.dsbsQry.insertarRecepcionParcialDetalle(productos, transaccion)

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

        console.log("__ingresoAutorizacion --------------------- ", obj);


        while (count <= lengthDatos) {
            productos = obj[count]

            productos.numero = obj.numero;
            productos.prefijo = obj.prefijo;

            let result = await this.dsbsQry.ingresoAutorizacion(productos, trx)

            resultado += result
            count++
            if (count == lengthDatos) {
                return resultado;
            }
        }
    }

    async __impuestos(detalle, impuesto, valores, cabecera, transaccion = null) {
        let producto
        let lengthDatos = detalle.length
        let count = 0

        while (count <= lengthDatos) {
            producto = detalle[count]

            if (!producto) {
                if (impuesto.sw_rtf === '2' || impuesto.sw_rtf === '3')
                    if (valores.subtotal >= parseFloat(impuesto.base_rtf)) {
                        console.log("porcentaje_rtf >>> ", cabecera.porcentaje_rtf, " >>> ", typeof cabecera.porcentaje_rtf);

                        valores.valorRetFte = valores.subtotal * (cabecera.porcentaje_rtf / 100);
                    } else {
                        console.log("esto es enserio????");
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
                console.log("valores.subtotal ->>>> ", valores.subtotal);
                console.log("valores.IvaTotal ->>>> ", valores.IvaTotal);
                console.log("valores.valorRetFte ->>>> ", valores.valorRetFte);
                console.log("valores.valorRetIca ->>>> ", valores.valorRetIca);
                console.log("valores.valorRetIva ->>>> ", valores.valorRetIva);

                console.log("valores.total >>>>>>>>>>>>> ", valores.total);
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

    async __generarPedidoFarmaciaAutomaticoIngreso(obj, tipoPedido, trx) {

        let frm = obj.ped_farmacia.split(',');
        obj.empresaDestino = frm[0];
        obj.centroDestino = frm[1];
        obj.bodegaDestino = frm[2];
        obj.urgencia_id = 0;

        if (obj.multiple == true) {
            let bod = obj.bodegas_pedidos.filter(item => item.empresa_id != obj.empresa_id);
            if (bod.length == 1) {
                obj.empresaId = bod[0].empresa_id;
                obj.centroUtilidadId = bod[0].centro_utilidad_id;
                obj.bodegaId = bod[0].bodega_id;
            } else
                throw { msg: 'Error al consultar temporales farmacia' };
        } else {
            obj.empresaId = obj.empresa_id;
            obj.centroUtilidadId = obj.centro_utilidad;
            obj.bodegaId = obj.bodega;
        }

        let resultado = await this.pedidosFarmaciasQuery.existeRegistroEncabezadoTemporal(obj.empresaDestino, obj.centroDestino, obj.bodegaDestino, obj.usuario_id)
        // console.log('parseInt(resultado[0].cantidad_registros)', parseInt(resultado[0].cantidad_registros), !(parseInt(resultado[0].cantidad_registros) == 0));
        console.log("resultado ---------------------------- ", resultado);

        // if(!resultado.length)
        //     throw {msg: 'Error al consultar temporales farmacia'};
        if (!(parseInt(resultado) == 0))
            throw { msg: 'Ya cuenta con un temporal para esta farmacia cree el pedido o elimine el temporal para poder continuar' };

        // return G.Q.ninvoke(that.m_I002, "insertarCabecerTemporalFarmacia", parametros, transaccion);
        let resul = await this.dsbsQry.insertarCabecerTemporalFarmacia(obj, tipoPedido, trx)
        console.log("insertarCabecerTemporalFarmacia --------------------------- ", resul);

        if (resul > 0) {
            let result = await this.dsbsQry.insertarDestalleTemporalFarmacia(obj, trx)
            return resul
        } else {
            throw { msg: 'Error al insertar la cabecera' };
        }
    }

    darFormatoTituloAdicionesDocumento(adicionales) {
        let obj = {};
        for (let i in adicionales) {
            let name = i.toUpperCase().replace(/_/g, " ");
            obj[i] = { valor: adicionales[i], titulo: name };
        }
        console.log('obj ::::::::::::::::::::::::::::::', obj);
        return obj;
    }

    async unificarDetalleOrdenCompra(obj: any, trxn = null) {

        let result = await this.dsbsQry.validaCantidadTotalProductos(obj)

        let productosUnicos = await this.combinarProductos(result)
        console.log("combinarProductos -------------------- ", productosUnicos);

        let info = {
            ordenId: obj.ordenId,
            productosUnicos: productosUnicos.productosCombinados
        }

        // let trx = trxn ? trxn : await this.dsbsQry.knex.transaction();
        // glob.trx = trx;
        let trx = await this.Global.crearTrx(trxn);
        let resultD = await this.dsbsQry.eliminarProductoDuplicado(info, trx)

        let info2 = {
            ordenId: obj.ordenId,
            productosDuplicados: productosUnicos.productosDuplicados,
            productosUnicos: productosUnicos.productosCombinados
        }

        let resullU = await this.dsbsQry.actualizarProductoDuplicado(info2, trx)


        // if(!trxn) trx.rollback();
        if (!trxn) trx.commit();
        return
    }

    async combinarProductos(productos: any) {
        const productoMap = new Map<string, { numero_unidades: number; numero_unidades_recibidas: number; item_id: string }>();
        const productosDuplicados: Set<string> = new Set();

        // Sumar las unidades de los productos con el mismo código y conservar uno de los item_id
        for (const producto of productos) {
            if (productoMap.has(producto.codigo_producto)) {
                const existingProduct = productoMap.get(producto.codigo_producto)!;
                productoMap.set(producto.codigo_producto, {
                    numero_unidades: existingProduct.numero_unidades + producto.numero_unidades,
                    numero_unidades_recibidas: existingProduct.numero_unidades_recibidas + producto.numero_unidades_recibidas,
                    item_id: existingProduct.item_id
                });
                productosDuplicados.add(producto.codigo_producto);
            } else {
                productoMap.set(producto.codigo_producto, {
                    numero_unidades: producto.numero_unidades,
                    numero_unidades_recibidas: producto.numero_unidades_recibidas,
                    item_id: producto.item_id
                });
            }
        }

        // Convertir el mapa de nuevo a un arreglo de objetos Producto
        const productosCombinados: any[] = [];
        productoMap.forEach((value, codigo_producto) => {
            productosCombinados.push({ codigo_producto, numero_unidades: value.numero_unidades, numero_unidades_recibidas: value.numero_unidades_recibidas, item_id: value.item_id });
        });

        return {
            productosCombinados,
            productosDuplicados: Array.from(productosDuplicados)
        };
    }


    async newDocTemporalAlba(obj, trxn = null) {

        const fechas = new Date();
        const formato = 'yyyy-MM-dd';
        const today = format(fechas, formato);

        let parametros = {
            usuario_id: obj.usuario_id,
            usuarioId: obj.usuario_id,
            observacion: obj.observacion,
            tipo_id_tercero: obj.tipo_id_tercero,
            tercero_id: obj.tercero_id,
            documento_compra: obj.documento_compra,
            fecha_doc_compra: today,
            bodegas_doc_id: obj.bodega_documento_id,
            bodegasDocId: obj.bodega_documento_id,
            doc_tmp_id: null,
            validaTipoDocTmp: obj.validaTipoDocTmp
        }

        if (obj.usuario_id === 0) {
            parametros.usuario_id = obj.usuario_id
        }

        parametros.doc_tmp_id = await this.dsbsQry.obtenerIdentificadorMovimientoTemporal()
        let resultValida = await this.dsbsQry.validaExistenciaTmp(parametros)
        if (resultValida.length > 0) throw { msg: "Ya se encuentra creado el temporal", status: 403 };

        let trx = await this.Global.crearTrx(trxn);
        await this.dsbsQry.newDocTemp(parametros, trx)
        await this.dsbsQry.newDocTemporalCompDirec(parametros, trx)
        // if(!trxn) trx.rollback();
        if (!trxn) trx.commit();
        return { doc_tmp_id: parametros?.doc_tmp_id }
    }

    async consultarDetallePedidoClientes(data) {
        let result = await this.pedidosClientesQuery.consultarDetallePedidoClientes(data.numeroPedido)
        return result
    }

    async isExistenciaBodega(data) {
        data['codigosProducto'] = data.productos.map(p => `'${p.codigo_producto}'`).join(', ');

        let result = await this.dsbsQry.isExistenciaBodega2(data)
        let productosEncontrados = result.map((product: any) => product.codigo_producto);
        let productosNoEncontrados = data.productos.filter((producto: any) => !productosEncontrados.includes(producto.codigo_producto));

        if (productosNoEncontrados.length === 0) {
            return
        } else {
            let productosNoEncontradosLog = productosNoEncontrados.map(p => p.codigo_producto).join(', ');
            throw { msg: "EL producto " + productosNoEncontradosLog + " no esta relacionado en existencias_bodega." };
        }
    }

}

export default documentosBodegasHelpers;
