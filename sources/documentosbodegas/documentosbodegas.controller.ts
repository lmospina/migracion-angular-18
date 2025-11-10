import { Request, Response, NextFunction } from 'express';
import DocumentosBodegasHelpers from './documentosBodegas.helpers';
import DocumentosBodegasQuery from './documentosBodegas.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class documentosbodegasController {

    dsbsHlp: DocumentosBodegasHelpers;
    dsbsQry: DocumentosBodegasQuery;
    Error: any;
    Glb: Global;


    constructor() {
        this.dsbsHlp = new DocumentosBodegasHelpers();
        this.dsbsQry = new DocumentosBodegasQuery();
        this.Error = new Error();
        this.Glb = new Global();
    }

     /**
     * Metodo encargado de consultar los documentos de los usuarios
     * @returns
     */

    async consultarDocumentosUsuario(req: Request, res: Response) {
        var data = req.query;

        console.log("consultarDocumentosUsuario >> documentosbodegasController ", data);

        const newToken = res.getHeader("newToken");

        try {
            const lista_documentos_usuario:any = await this.dsbsHlp.consultarDocumentosUsuario(data);
            lista_documentos_usuario.newToken = newToken;
            // console.log("lista_documentos_usuario >> documentosbodegasController ", lista_documentos_usuario);
            res.send(lista_documentos_usuario);
            return true;
        } catch (err) {
            console.log('err :::::::::::::::::', err);
            const response = { error: true, payload: err, newToken: newToken };
            res.send(response);
            return false;
        }


    }
    async listarEgresos(req: Request, res: Response) {

        const newToken = res.getHeader("newToken");

        try {
            var data = req.query;
            console.log("data en listarEgresos >>>>>>>>>>> ", data);

            const lista_egresos:any = await this.dsbsHlp.listarEgresos(data);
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

    /**
     *
     * @param req
     * @param res
     * @returns
     */
    async listarCleintesBodegas(req: Request, res: Response) {

        const newToken = res.getHeader("newToken");
        var data = req.query;

        try {
            const lista_cliente:any = await this.dsbsHlp.listarCleintesBodegas(data);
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
            const lista_cliente:any = await this.dsbsHlp.listarTiposTerceros();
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

    /**
     * obtiene los producto, en caso de haber error retorna mensaje
     * @param req
     * @param res
     * @returns
     */
    async listarProductosBodegas(req: Request, res: Response) {

        // const newToken = res.getHeader("newToken");
        // var data = req.query;

        // try {
        //     const lista_producto:any = await this.dsbsHlp.listarProductosBodegas(data);
        //     lista_producto.newToken = newToken;
        //     console.log("listarProductosBodegas >> documentosbodegasController ", lista_producto);
        //     res.send(lista_producto);
        //     return true;
        // } catch (err) {
        //     const response = { error: true, payload: err, newToken: newToken };
        //     res.send(response);
        //     return false;
        // }

        let data: any = req.query;
        console.log("data en listarProductosBodegas >>> ",data);

        let campos = [
            {op: 'tipo_doc', txt: 'tipo documento' },
            {op: 'tipobusqueda', txt: 'tipo busqueda' },
            {op: 'filtroBusqueda', txt: 'filtro busqueda' },
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if (validacion) throw { msg: validacion };
        var response = await this.dsbsHlp.listarProductosBodegas(data);
        res.send(this.Glb.r({error: false, payload:response}));


    }

    /**
     * Obtiene los lotes del producto seleccionado
     * @param req
     * @param res
     * @returns
     */
    async listarLotesDocumentos(req: Request, res: Response) {

        const newToken = res.getHeader("newToken");
        var data = req.query;

        try {
            const lista_lotes:any = await this.dsbsHlp.listarLotesDocumentos(data);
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

    /**
     * registra el temporal del documento
     * @param req
     * @param res
     * @returns
     */
    async newDocTemporal(req: Request, res: Response) {

        var that = this;
        const newToken = res.getHeader("newToken");
        var data = req.body;
        var doc_tmp_id = null;

        try {
            const doc_tmp_id2:any = await that.dsbsHlp.obtener_identificicador_movimiento_temporal().then(async function (respuesta) {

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

                    const ingreso_mov_tmp = await that.dsbsHlp.ingresar_movimiento_bodega_temporal(obj).then(async function (resp) {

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
                            const MovimientoConceptoEgreso_tmp = await that.dsbsHlp.generarMovimientoConceptoEgresoTmp(parametros).then(function (resulltado) {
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

    async newDocTemporalAlba(req: Request, res: Response){
        let data: any = req.body
        let campos = [
            {op: 'observacion', txt: 'Observacion'},
            {op: 'tipo_id_tercero', txt: 'Tipo tercero'},
            {op: 'tercero_id', txt: 'Tercero id'},
            {op: 'documento_compra', txt: 'Documento compra'},
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.dsbsHlp.newDocTemporalAlba(data);
        // res.send(this.Glb.r(response));
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /**
     * agrega el produto al temporal
     * @param req
     * @param res
     * @returns
     */
    async agregarItem (req: Request, res: Response){
        var that = this;
        const newToken = res.getHeader("newToken");
        var data = req.body;
        console.log("data en agregarItem >>  ", data);


        var lote = null;
        lote = data.lote;
        console.log("prueba de lote >>> ", lote);

        data.lote = JSON.parse(lote);
        try {

            let campos = [{op: 'empresaId', txt: 'empresa'},{op: 'doc_tmp_id', txt: 'id del temporal'},{op: 'centroUtilidadId', txt: 'centro utilidad'},{op: 'bodegaId', txt: 'bodegaId'},{op: 'codigo_producto', txt: 'codigo producto'},{op: 'lote', txt: 'lote'}];
            let validacion = this.Glb.validarCampos(data, campos);
            if(validacion) throw {msg: validacion};
            let camposLote = [{op: 'lote', txt: 'lote'},{op: 'fecha_vencimiento', txt: 'fecha vencimiento'},{op: 'Cantidad', txt: 'Cantidad'}];
            let validacion_lote = this.Glb.validarCampos(data.lote, camposLote);
            if(validacion_lote) throw {msg: validacion_lote};

            const resultado:any = await that.dsbsHlp.consultarItem(data);

                if (resultado.payload.rows.length >0) {
                    throw {msg: "El producto " + data.codigo_producto + " ya se encuentra registrado en el documento de traslado."};
                }
                else
                {

                    var guardar = await that.dsbsHlp.guardarItemE007(data);
                    if(guardar.error) throw {msg: "error al guardar el producto " +data.codigo_producto };
                    resultado.payload.msg  = "El producto " + data.codigo_producto + " se registro exitosamente.";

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
        let data:any = req.body;
        let campos = [
            {op: 'doc_tmp_id', txt: 'id del temporal'},
            {op: 'item_id', txt: 'id del item'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.dsbsHlp.dsbsQry.eliminarItem(data);
        res.send(this.Glb.r({error: false, payload:response}));


    }

    /**
     *
     * @param req
     * @param res
     * @returns
     */
    async listarProductosAdd(req:Request, res:Response){
        let data:any = req.query;
        let campos = [
            {op: 'doc_tmp_id', txt: 'id del temporal'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.dsbsHlp.dsbsQry.listarProductosAdd(data);
        res.send(this.Glb.r({error: false, payload:response}));

    }

    /**
     * crea el documento
     * agrega los movimientos conceptos
     * agrega el detalle del documento
     * elimina los movimientos del concepto egreso
     * elimina el temporal del documento
     * @param req
     * @param res
     * @returns
     */
    async crearDocumento(req: Request, res: Response)
    {
        var data = req.body;
        console.log("crearDocumento >> documentosbodegasController ", data);
        const newToken = res.getHeader("newToken");
        var parametros ={};
        var trx;

        try {
            const crearDocumento:any = await this.dsbsHlp.crearDocumento(data).then(async (crear_Documento:any)=>{
                console.log("\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n###############################   crearDocumento    ###############################\n\n\n\n",
                 crear_Documento,"\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n");

                 if (crear_Documento.error) {throw crear_Documento.payload}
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

                return await this.dsbsHlp.agregarMovimientoConceptoEgreso(parametros, trx);
            }).then(async movimiento_conceptos_egresos_agregado =>{

                trx = movimiento_conceptos_egresos_agregado.trx;
                return await this.dsbsHlp.agregardocumento_d(parametros,trx);

            }).then(async documento_d_agregado => {

                trx = documento_d_agregado.trx;
                return await this.dsbsHlp.eliminarMovimientoConceptoEgreso(parametros, trx);

            }).then(async eliminar_movimiento_concepto_egreso => {
                trx = eliminar_movimiento_concepto_egreso.trx;
                return this.dsbsHlp.eliminarDocumentoTemporal_d(parametros, trx);
            }).then(async eliminar_documento_temporal_d => {
                trx = eliminar_documento_temporal_d.trx;
                return eliminar_documento_temporal_d;
            }).then(async resultado => {
                if (resultado) {
                    trx.commit();
                    return parametros;
                } else {
                    trx.rollback();
                    throw ' Fallo ';
                }
            })

            const renponse = { error: false, payload: crearDocumento, newToken: newToken };
            console.log("-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*\n\n\n\n\n\n\n\n crearDocumento FINAL!!!!!!!!! >>>> \n", renponse, "\n\n\n\n\n\n\n\n-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*-*");
            res.send(renponse);
            return true;

        } catch (error) {
            console.log(`/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*\n\n\n\n\n\n\n\n\n${error}\n\n\n\n\n\n\n\n\n/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*/*`);

            const response = { error: true, payload: error, newToken: newToken };
            res.send(response);
            return false;
        }

    }
    /**
     * Genera el PDF del documento
     * @param parametros debetener los siguientes campos:
     * @param empresa_id empresa de donde se realiza la consulta
     * @param prefijo
     * @param numero
     * @param tipoEngreso
     */

    async generarPDfDocumentoBodega(req: Request, res: Response){
        var parametros = req.body;
        var tipoEngreso = null;
        tipoEngreso = parametros.tipoEngreso;
        parametros.tipoEngreso = JSON.parse(tipoEngreso)

        console.log('generarPDfDocumentoBodega ************************++++++++++++++++++++++++++++++++++', parametros);

        let campos = [{op: 'empresa_id', txt: 'id empresa'},
        {op: 'prefijo', txt: 'prefijo'},
        {op: 'numero', txt: 'numero de documento'},
        // {op: 'tipoEngreso', txt: 'tipo de engreso'}
    ];
        let validacion = this.Glb.validarCampos(parametros, campos);
        if(validacion) throw {msg: validacion};
        parametros.serverUrl = this.Glb.getReqReferer(req)
        console.log('parametros.serverUrl', parametros.serverUrl);
        let response = await this.dsbsHlp.generarPDfDocumentoBodega(parametros)
        res.send(this.Glb.r(response));

    }

    /**
     * +Documento: I002
     * +Descripcion: Lista proveedores por filtro de busqueda
     * @returns {response {error: bool, payload: any[]}}
     */
    async listarProveedores(req:Request, res:Response){
        let response = await this.dsbsHlp.dsbsQry.listarProveedores(req.query);
        res.send(this.Glb.r({error: false, payload: response}));
    }

    /**
     * +Documento: I002
     * +Descripcion: Lista productos para ser asignados
     * @returns {response {error: bool, payload: any[]}}
     */
    async listarProductosParaAsignar(req:Request, res:Response){
        let response = await this.dsbsHlp.dsbsQry.listarProductosParaAsignar(req.query);
        res.send(this.Glb.r({error: false, payload: response}));
    }

    /**
     * +Documento: I002
     * +Descripcion: Lista productos por autorizar
     * @returns {response {error: bool, payload: any[]}}
     */
    async listarProductosPorAutorizar(req:Request, res:Response){
        let response = await this.dsbsHlp.dsbsQry.listarProductosPorAutorizar(req.query);
        res.send(this.Glb.r({error: false, payload: response}));
    }

    /**
     * +Documento: I002
     * +Descripcion: Lista productos por autorizar
     * @returns {response {error: bool, payload: any[]}}
     */
    async listarGetDocTemporal(req:Request, res:Response){

        let dias_vencimiento = await this.dsbsHlp.dsbsQry.obtenerDiasVencimiento(req.query)
        let dias_venc = dias_vencimiento.length ?  dias_vencimiento[0].valor : 45;
        let response = await this.dsbsHlp.dsbsQry.listarGetDocTemporal(req.query);

        if (response.length > 0) {
            response[0].dias_venc = dias_venc
            // console.log("listarGetDocTemporal Controller dias_venc ---------------------- ", response);
        }

        res.send(this.Glb.r({error: false, payload: response}));
    }

    /**
     * +Documento: I002
     * +Descripcion: Insertar item FOC
     * @returns {response {error: bool, payload: any[]}}
     */
    async insertItemFOC(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'cantidad', txt: 'cantidad'},
            {op: 'codProducto', txt: 'codigo producto'},
            {op: 'lote', txt: 'lote'},
            {op: 'fechaVencimiento', txt: 'fecha de vencimiento'},
            {op: 'justificacionIngreso', txt: 'justificacion'},
            {op: 'ordenPedidoId', txt: 'numero orden pedido'},
            {op: 'totalCosto', txt: 'total costo'},
            {op: 'itemId', txt: 'item'},
            {op: 'valorUnitarioCompra', txt: 'valor unitario compra'},
            {op: 'valorUnitarioFactura', txt: 'valor unitario factura'},
            {op: 'fechaIngreso', txt: 'fecha ingreso'},
            // {op: 'porcentajeGravamen', txt: 'porcentaje iva'},
            {op: 'docTmpId', txt: 'documento temporal id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.dsbsHlp.insertItemFOC(data);
        res.send(this.Glb.r({error: response.error, payload: response.payload}));
    }

    /**
     * +Documento: Es generico se puede utilizar para diferentes
     * +Descripcion: Eliminar item producto FOC
     * @returns {response {error: bool, payload: any[]}}
     */
    async deleteItemProductoFOC(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'codProducto', txt: 'codigo producto'},
            {op: 'itemId', txt: 'item'},
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response:any = await this.dsbsHlp.deleteItemProducto(data);
        res.send(this.Glb.r({error: response.error, payload: response.payload}));
    }

    /**
     * +Documento: I002
     * +Descripcion: Eliminar temporal creado
     * @returns {response {error: bool, payload: any[]}}
     */
    async deleteGetDocTemp(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'ordenPedidoId', txt: 'Orden pedido Id'},
            {op: 'itemId', txt: 'item'},
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let error = await this.dsbsHlp.deleteGetDocTemp(data);
        res.send(this.Glb.r({error}));
    }

    /**
     * +Documento: todos
     * +Descripcion: Eliminar temporal creado
     * @returns {response {error: bool, payload: any[]}}
     */
    async newDocTemp(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'ordenPedidoId', txt: 'Orden pedido Id'},
            {op: 'bodegasDocId', txt: 'documento bodega id'},
            {op: 'observacion', txt: 'documento bodega id'},
            {op: 'helpers', txt: 'identificador de documento'},
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let funcion = 'newDocTemp'+data.helpers
        let error = await this.dsbsHlp[funcion](data);
        res.send(this.Glb.r({error}));
    }

    /**
     * +Documento: todos
     * +Descripcion: Eliminar temporal creado
     * @returns {response {error: bool, payload: any[]}}
     */
    async addItemDocTemporal(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'ordenPedidoId', txt: 'Orden pedido Id'},
            {op: 'cantidadSolicitada', txt: 'Cantidad recibida'},
            {op: 'valor', txt: 'valor'},
            {op: 'fechaVencimiento', txt: 'Fecha vencimiento'},
            {op: 'lote', txt: 'Lote'},
            {op: 'total_costo', txt: 'total costo'},
            {op: 'helpers', txt: 'identificador de documento'},
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let funcion = 'addItemDocTemporal'+data.helpers
        let error = await this.dsbsHlp[funcion](data);
        res.send(this.Glb.r({error}));
    }

    /**
     * +Documento: todos
     * +Descripcion: Añadir el detalle del documento temporal
     * @returns {response {error: bool, payload: any[]}}
     */
    async addItemDocTemporalGlobal(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'doc_tmp_id', txt: 'Documento temporal id'},
            {op: 'codigo_producto', txt: 'Codigo producto'},
            {op: 'bodega_documento_id', txt: 'Bodega documento id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        // let funcion = 'addItemDocTemporalGlobal'+data.helpers
        let response = await this.dsbsHlp.addItemDocTemporalGlobal(data);
        res.send(this.Glb.r({error: false, payload: response}));
    }


    async integracionDocumentoDespachoAlba(req:Request, res:Response){
        let data: any = req.body;
        this.Glb.validacionCampos(data, [
            {op: 'prefijo', txt: 'prefijo'},
            {op: 'numero', txt: 'numero de documento'},
            {op: 'tipo_id_tercero', txt: 'tipo tercero'},
            {op: 'tercero_id', txt: 'tercero'},
            {op: 'documento_compra', txt: 'Documento compra'},
        ]);
        // let funcion = 'addItemDocTemporalGlobal'+data.helpers
        let response = await this.dsbsHlp.integracionDocumentoDespachoAlba(data);
        res.send(this.Glb.r({error: false, payload: response}));
    }

    

    /**
     * +Descripcion: Lista los item temporales
     * @returns {response {error: bool, payload: any[]}}
     */
    async listarGetItemsDocTemporal(req:Request, res:Response){
        let response = await this.dsbsHlp.dsbsQry.listarGetItemsDocTemporal(req.query);
        res.send(this.Glb.r({error: false, payload: response}));
    }

    /**
     * +Documento: todos
     * +Descripcion: Eliminar temporal creado
     * @returns {response {error: bool, payload: any[]}}
     */
    async eliminarProductoMovimientoBodegaTemporal(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'itemId', txt: 'item id'}
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let error = await this.dsbsHlp.eliminarProductoMovimientoBodegaTemporal(data);
        res.send(this.Glb.r({error}));
    }

    /**
     * +Documento: todos
     * +Descripcion: Eliminar temporal creado
     * @returns {response {error: bool, payload: any[]}}
     */
    async execCrearDocumento(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'docTempId', txt: 'Documento temporal id'},
            {op: 'ordenPedidoId', txt: 'Orden pedido id'},
            {op: 'bodegas_pedidos', txt: 'bodegas pedidos'},
        ]
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        data.serverUrl = this.Glb.getReqReferer(req)
        let payload = await this.dsbsHlp.execCrearDocumento(data);
        res.send(this.Glb.r({payload}));
    }

    /**
     * +Descripcion: Lista proveedores por filtro de busqueda
     * @returns {response {error: bool, payload: any[]}}
     */
    async listarTiposDocumentosBodegaEmpresa(req: Request, res: Response) {
        console.log("listarTiposDocumentosBodegaEmpresa --------------- ", req.query);
        let response = await this.dsbsHlp.dsbsQry.listarTiposDocumentosBodegaEmpresa(req.query);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /*
     * +Descripcion: Lista proveedores por filtro de busqueda
     * @returns {response {error: bool, payload: any[]}}
     */
    async listarDocumetosTemporales(req: Request, res: Response) {
        var obj = req.query;
        // obj.numeroDocumento= JSON.parse(req.query.numeroDocumento.toString());
        // console.log("listarDocumetosTemporales --------------- " obj);
        let response = await this.dsbsHlp.dsbsQry.listarDocumetosTemporales(req.query);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    /*
     * +Descripcion: Lista proveedores por filtro de busqueda
     * @returns {response {error: bool, payload: any[]}}
     */
    async eliminarGetDocTemporal(req: Request, res: Response) {
        var obj = req.body;
        let campos = [
            {op: 'doc_tmp_id', txt: 'bodega farmacia'},
            {op: 'usuarioId', txt: 'usuario'},
        ];
        let validacion = this.Glb.validarCampos(obj, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.dsbsHlp.eliminarGetDocTemporal(obj);
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarDocumetosGenerados(req: Request, res: Response) {
        var obj = req.query;
        let campos = [
            {op: 'tipoDocGeneralId', txt: 'documento general'},
            {op: 'invTipoMovimiento', txt: 'tipo de movimiento'},
            {op: 'pagina', txt: 'pagina'},
        ];
        let validacion = this.Glb.validarCampos(obj, campos);
        if(validacion) throw {msg: validacion};
        let response = null
        if (obj.tipoDocGeneralId == 'I011') {
             response = await this.dsbsHlp.listarDocumetosGenerados_I011(obj);
        } else {
             response = await this.dsbsHlp.dsbsQry.listarDocumetosGenerados(obj);
        }
        // console.log("OBJ listarDocumetosGenerados ----------------> ", obj);
        // console.log("response listarDocumetosGenerados >>>> ", response);
        res.send(this.Glb.r({ error: false, payload: response }));

    }

    async crearHtmlAutorizacion(req: Request, res: Response) {
        var obj = req.query;
        let campos = [
            // {op: 'empresa_id', txt: 'id empresa'},
            {op: 'prefijo', txt: 'prefijo'},
            {op: 'numero', txt: 'numero de documento'},
        ];
        obj.serverUrl = this.Glb.getReqReferer(req)
        let validacion = this.Glb.validarCampos(obj, campos);
        if(validacion) throw {msg: validacion};
        console.log("prueba crearHtmlAutorizacion >>>> ", obj);
        let response = await this.dsbsHlp.crearHtmlAutorizacion(obj);
        res.send(this.Glb.r(response));
    }

    async imprimirTorre(req: Request, res: Response) {
        var obj = req.query;
        console.log("prueba imprimirTorre >>>> ", obj);
        let campos = [
            {op: 'prefijo', txt: 'prefijo de documento'},
            {op: 'numero', txt: 'numero de documento'},
            {op: 'prefijoFactura', txt: 'prefijo de la factura'},
            {op: 'numeroFactura', txt: 'numero de la factura'},
            {op: 'torre', txt: 'torre'},
        ];
        obj.serverUrl = this.Glb.getReqReferer(req)
        let validacion = this.Glb.validarCampos(obj, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.dsbsHlp.imprimirTorre(obj);
        res.send(this.Glb.r(response));
    }


    /**
        * +Descripcion: Consultar Documentos Usuario
        * @returns {response {error: bool, payload: any[]}}
    */
     async _consultarDocumentosUsuario(req:Request, res:Response){
        let data:any = req.query;
        let validacion = this.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'},{op: 'centroUtilidadId', txt: 'centro utilidad'},{op: 'bodegaId', txt: 'bodega'},{op: 'tipoDocumento', txt: 'tipo documento'},{op: 'usuarioId', txt: 'usuario'}]);
        if(validacion) throw {msg: validacion};
        let payload = await this.dsbsHlp.dsbsQry._consultarDocumentosUsuario(data.empresaId, data.centroUtilidadId, data.bodegaId, data.tipoDocumento, data.usuarioId);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Consultarlos parametros de retencion
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarParametrosRetencion(req:Request, res:Response){
        let data:any = req.query;
        let payload = await this.dsbsHlp.dsbsQry.listarParametrosRetencion(data);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Unificar el detalle de la orden de compra
        * @returns {response {error: bool, payload: any[]}}
    */
     async unificarDetalleOrdenCompra(req:Request, res:Response){
        let data:any = req.body;
        let payload = await this.dsbsHlp.unificarDetalleOrdenCompra(data);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Unificar el detalle de la orden de compra
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDetallePedidoClientes(req:Request, res:Response){
        let data:any = req.query;
        let payload = await this.dsbsHlp.consultarDetallePedidoClientes(data);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Unificar el detalle de la orden de compra
        * @returns {response {error: bool, payload: any[]}}
    */
     async isExistenciaBodega(req:Request, res:Response){
        let data:any = req.body;
        this.Glb.validacionCampos(data, [
            {op: 'tipo_id_tercero', txt: 'tipo tercero'},
            {op: 'tercero_id', txt: 'tercero'},
        ])
        let payload = await this.dsbsHlp.isExistenciaBodega(data);
        res.send(this.Glb.r({payload}));
    }

}
