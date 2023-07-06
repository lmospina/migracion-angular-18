import { Request, Response, NextFunction } from 'express';
import documentosBodegasHelpers from './documentosBodegas.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class documentosbodegasController {

    documentosBodegasHelpers: any;
    Error: any;
    Global: any;


    constructor() {
        this.documentosBodegasHelpers = new documentosBodegasHelpers();
        this.Error = new Error();
        this.Global = new Global();
    }

    async consultarDocumentosUsuario(req: Request, res: Response) {
        var data = req.query;

        console.log("consultarDocumentosUsuario >> documentosbodegasController ", data);

        const newToken = res.getHeader("newToken");

        try {
            const lista_documentos_usuario = await this.documentosBodegasHelpers.consultarDocumentosUsuario(data);
            lista_documentos_usuario.newToken = newToken;
            console.log("lista_documentos_usuario >> documentosbodegasController ", lista_documentos_usuario);
            res.send(lista_documentos_usuario);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }


    }
    async listarEgresos(req: Request, res: Response) {
        console.log("listarEgresos >> documentosbodegasController ");

        const newToken = res.getHeader("newToken");

        try {
            const lista_egresos = await this.documentosBodegasHelpers.listarEgresos();
            lista_egresos.newToken = newToken;
            console.log("listarEgresos >> documentosbodegasController ", lista_egresos);
            res.send(lista_egresos);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }


    }

    async listarCleintesBodegas(req: Request, res: Response) {

        const newToken = res.getHeader("newToken");
        var data = req.query;

        try {
            const lista_cliente = await this.documentosBodegasHelpers.listarCleintesBodegas(data);
            lista_cliente.newToken = newToken;
            console.log("listarCleintesBodegas >> documentosbodegasController ", lista_cliente);
            res.send(lista_cliente);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }


    }


    async listarTiposTerceros(req: Request, res: Response) {

        const newToken = res.getHeader("newToken");
        var data = req.query;

        try {
            const lista_cliente = await this.documentosBodegasHelpers.listarTiposTerceros(data);
            lista_cliente.newToken = newToken;
            console.log("listarCleintesBodegas >> documentosbodegasController ", lista_cliente);
            res.send(lista_cliente);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }


    }

    async listarProductosBodegas(req: Request, res: Response) {

        const newToken = res.getHeader("newToken");
        var data = req.query;

        try {
            const lista_producto = await this.documentosBodegasHelpers.listarProductosBodegas(data);
            lista_producto.newToken = newToken;
            console.log("listarProductosBodegas >> documentosbodegasController ", lista_producto);
            res.send(lista_producto);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }


    }

    async listarLotesDocumentos(req: Request, res: Response) {

        const newToken = res.getHeader("newToken");
        var data = req.query;

        try {
            const lista_lotes = await this.documentosBodegasHelpers.listarLotesDocumentos(data);
            lista_lotes.newToken = newToken;
            console.log("listarLotesDocumentos >> documentosbodegasController ", lista_lotes);
            res.send(lista_lotes);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }


    }

    async newDocTemporal(req: Request, res: Response) {

        var that = this;
        const newToken = res.getHeader("newToken");
        var data = req.query;
        var doc_tmp_id = null;

        try {
            const doc_tmp_id2 = await that.documentosBodegasHelpers.obtener_identificicador_movimiento_temporal().then(async function (respuesta) {

                console.log("newDocTemporal >> documentosbodegasController ", respuesta);
                doc_tmp_id = respuesta.payload.rows[0].doc_tmp_id;

                var obj = {
                    doc_tmp_id: doc_tmp_id,
                    observacion: data.observacion,
                    usuario_id: data.usuarioId,
                    bodega_doc_id: data.bodegas_doc_id
                }

                console.log("obj en newDocTemporal >>>>>>>>>>>> ", obj);
                // return false;

                try {

                    const ingreso_mov_tmp = await that.documentosBodegasHelpers.ingresar_movimiento_bodega_temporal(obj).then(async function (resp) {

                        var parametros = {
                            doc_tmp_id: doc_tmp_id,
                            sw_costo_manual: '0',
                            concepto_egreso_id: data.concepto_egreso_id,
                            bodega_doc_id: data.bodegas_doc_id,
                            empresa_id: data.empresaId,
                            usuario_id: data.usuarioId,
                            tercero_id: data.tercero_id,
                            tipo_id_tercero: data.tipo_id_tercero
                        }

                        try {
                            const MovimientoConceptoEgreso_tmp = await that.documentosBodegasHelpers.generarMovimientoConceptoEgresoTmp(parametros).then(function (resulltado) {
                                // var movimiento_temporal_id = doc_tmp_id;
                                const response = { error: false, payload: {movimiento_temporal_id : doc_tmp_id}, newToken: newToken };
                                return response;
                            })
                            console.log( " 1 > ", MovimientoConceptoEgreso_tmp);
                            
                            return MovimientoConceptoEgreso_tmp;

                        } catch (error) {
                            const response = { error: true, payload: error, newToken: newToken };
                            res.send(response);
                            return false;
                        }
                    });
                    console.log( " 2 > ", ingreso_mov_tmp);

                    return ingreso_mov_tmp;

                } catch (error) {
                    const response = { error: true, payload: error, newToken: newToken };
                    res.send(response);
                    return false;
                }
            })

            doc_tmp_id2.newToken = newToken;

            console.log("veamos el doc_tmp_id2 >>> ", doc_tmp_id2);
            
            res.send(doc_tmp_id2);
            return true;


        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }


    }


    async agregarItem (req: Request, res: Response){
        var that = this;
        const newToken = res.getHeader("newToken");
        var data = req.query; 
               
        var lote = null;
        lote = req.query.lote;
        data.lote = JSON.parse(lote);
        try {
            
            // var resultado = await that.documentosBodegasHelpers.consultarItem(data).then(async function (item) {
            //     var reslt = [];
            //     if (item.payload.rows.length >0) {
            //         reslt['msj'] = "El producto " + data.codigo_producto + " ya se encuentra registrado en el documento de traslado."; 
            //         return reslt;

            //     }
            //     else
            //     {
                    
            //         var guardar = await that.documentosBodegasHelpers.guardarItemE007(data)
            //         reslt['msj'] = "El producto " + data.codigo_producto + " se registro exitosamente.";                    

            //         return reslt;
            //     }
                
            // });

            const resultado = await that.documentosBodegasHelpers.consultarItem(data);

            var reslt = '';
                if (resultado.payload.rows.length >0) {
                    reslt = "El producto " + data.codigo_producto + " ya se encuentra registrado en el documento de traslado."; 

                }
                else
                {
                    
                    var guardar = await that.documentosBodegasHelpers.guardarItemE007(data)
                    reslt = "El producto " + data.codigo_producto + " se registro exitosamente.";                    

                }
            
            resultado.newToken = newToken;
            console.log("agregarItem >> documentosbodegasController ", resultado);
            res.send(resultado);
            return true;

        } catch (error) {
            console.log("error ---------------------- ", error);
            
            const response = { error: true, payload: error, newToken: newToken };
            res.send(response);
            return false;
        }
        
    }

    async eliminarItem (req: Request, res: Response)
    {
        var data = req.query;
        console.log("eliminarItemE007 >> documentosbodegasController ", data);
        const newToken = res.getHeader("newToken");

        try {
            const resultado = await this.documentosBodegasHelpers.eliminarItemE007(data);
            resultado.newToken = newToken;
            console.log('resultado de eliminarItemE007 >> ', resultado);
            res.send(resultado);
            return true;

        } catch (error) {
            const response = { error: true, payload: error, newToken: newToken };
            res.send(response);
            return false;
        }

    }



    
    async listarProductosAdd (req: Request, res: Response)
    {
        var data = req.query;

        console.log("listarpedidosAdd >> documentosbodegasController ", data);
        const newToken = res.getHeader("newToken");

        try {
            const lista_Productos_seleccionados = await this.documentosBodegasHelpers.listarProductosAdd(data);
            lista_Productos_seleccionados .newToken = newToken;
            console.log("lista_Productos_seleccionados >> documentosbodegasController ", lista_Productos_seleccionados );
            res.send(lista_Productos_seleccionados);
            return true;
        } catch (err) {
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }

    }


    async crearDocumento(req: Request, res: Response)
    {
        var data = req.query;
        console.log("crearDocumento >> documentosbodegasController ", data);
        const newToken = res.getHeader("newToken");
        var parametros ={};
        var trx;

        try {
            const crearDocumento = await this.documentosBodegasHelpers.crearDocumento(data).then(async crear_Documento=>{
                console.log("\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n###############################   crearDocumento    ###############################\n\n\n\n",
                 crear_Documento,"\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n");

                trx= crear_Documento.trx;

                parametros['empresa_id'] = crear_Documento.resultado.empresa_id;
                parametros['prefijo_documento'] = crear_Documento.resultado.prefijo_documento;
                parametros['numeracion_documento'] = crear_Documento.resultado.numeracion_documento;
                parametros['sw_costo_manual'] = '0';
                parametros['departamento'] = '011';
                
                parametros['doc_tmp_id'] = data.doc_tmp_id;
                parametros['concepto_egreso_id'] = data.concepto_egreso_id;
                parametros['tipo_id_tercero'] = data.tipo_id_tercero;
                parametros['tercero_id'] = data.tercero_id;
                parametros['usuarioId'] = data.usuarioId;

                return await this.documentosBodegasHelpers.agregarMovimientoConceptoEgreso(parametros, trx);
            }).then(async movimiento_conceptos_egresos_agregado =>{

                trx = movimiento_conceptos_egresos_agregado.trx;
                return await this.documentosBodegasHelpers.agregardocumento_d(parametros,trx);

            }).then(async documento_d_agregado => {

                trx = documento_d_agregado.trx;
                return await this.documentosBodegasHelpers.eliminarMovimientoConceptoEgreso(parametros, trx);

            }).then(async eliminar_movimiento_concepto_egreso => {
                trx = eliminar_movimiento_concepto_egreso.trx;
                console.log("estamos aquiiiiii ojala haga el rollback");
                trx.rollback();

            })
            
            
            crearDocumento.newToken = newToken;
            res.send(crearDocumento);
            return true;
            
        } catch (error) {
            console.log(`/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*\n\n\n\n\n\n\n\n\n${error}\n\n\n\n\n\n\n\n\n/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*`);
            
            const response = { error: true, payload: error, newToken: newToken };
            res.send(response);
            return false;
        }

    }
}
