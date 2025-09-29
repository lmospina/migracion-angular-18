import {Request, Response, NextFunction} from 'express';
import E008Helper from './E008.helpers';
import E008Query from './E008.query';
import Global from '../../../global_helpers/global.helpers';

export default class E008Controller {
    e008Hlp: E008Helper;
    e008Qry: E008Query;
    Glb: Global;

    constructor () {
        this.Glb = new Global();
        this.e008Hlp = new E008Helper();
        this.e008Qry = new E008Query();
    }


    /**
        * +Descripcion: Permite imprimir el docuemento de un despacho
        * @returns {response {error: bool, payload: any[]}}
    */
    async imprimirDocumentoDespacho(req:Request, res:Response){
        let data:any = req.query;
        let campos = [{op: 'empresaId', txt: 'empresa'}, {op: 'prefijo', txt: 'prefijo'}, {op: 'numero', txt: 'numero'}, {op: 'usuarioId', txt: 'usuario'}];
        console.log('imprimirDocumentoDespacho ==========>', data);
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let serverUrl = this.Glb.getReqReferer(req);
        let payload = await this.e008Hlp.imprimirDocumentoDespacho(data.empresaId, data.prefijo, data.numero, data.usuarioId, serverUrl);
        res.send(this.Glb.r({error: false, payload}));
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentoTemporalClientes(req:Request, res:Response){
        let data:any = req.query;
        let validacion = this.Glb.validarCampos(data, [{op: 'numeroPedido', txt: 'pedido'},]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.consultarDocumentoTemporalClientes(data.numeroPedido, data.usuarioId, data.eliminarItemTablet);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentoTemporalFarmacias(req:Request, res:Response){
        let data:any = req.query;
        let validacion = this.Glb.validarCampos(data, [{op: 'numeroPedido', txt: 'pedido'},]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.consultarDocumentoTemporalFarmacias(data.numeroPedido, data.usuarioId, data.eliminarItemTablet);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Eliminar Producto Documento Temporal CLIENTES / FARMACIAS
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarProductoDocumentoTemporal(req:Request, res:Response){
        let data:any = req.body;
        let validacion = this.Glb.validarCampos(data, [{op: 'itemId', txt: 'Item id'},{op: 'documentoTemporalId', txt: 'Documento temporal id'},{op: 'codigoProducto', txt: 'codigoProducto'},{op: 'usuarioId', txt: 'usuario'}]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.eliminarProductoDocumentoTemporal(data.documentoTemporalId, data.itemId, data.codigoProducto, data.usuarioId);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
     async documentoTemporalClientes(req:Request, res:Response){
        let data:any = req.body;
        let validacion = this.Glb.validarCampos(data, [{op: 'numeroPedido', txt: 'numero pedido'},{op: 'tipoTerceroId', txt: 'tipo tercero'},{op: 'terceroId', txt: 'tercero'},{op: 'observacion', txt: 'observacion'},{op: 'empresaId', txt: 'empresa'},{op: 'usuarioId', txt: 'usuario'}]);
        if(validacion) throw {msg: validacion};
        let docTmpId = await this.e008Hlp.documentoTemporalClientes(data.empresaId, data.numeroPedido, data.tipoTerceroId, data.terceroId, data.observacion, data.usuarioId);
        res.send(this.Glb.r({payload:{docTmpId}}));
    }

     /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
      async documentoTemporalFarmacias(req:Request, res:Response){
        let data:any = req.body;
        let validacion = this.Glb.validarCampos(data, [{op: 'numeroPedido', txt: 'numero pedido'},{op: 'observacion', txt: 'observacion'},{op: 'farmaciaId', txt: 'farmacia'},{op: 'empresaId', txt: 'empresa'},{op: 'usuarioId', txt: 'usuario'}]);
        if(validacion) throw {msg: validacion};
        let docTmpId = await this.e008Hlp.documentoTemporalFarmacias(data.empresaId, data.numeroPedido, data.farmaciaId, data.observacion, data.usuarioId);
        res.send(this.Glb.r({payload:{docTmpId}}));
    }

    async detalleDocumentoTemporalConValidacionCantidadIngresada(req:Request, res:Response){
        let data:any = req.body;
        console.log('detalleDocumentoTemporalConValidacionCantidadIngresada ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'centro utilidad'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'usuarioSeparador', txt: 'usuario'},
            {op: 'iva', txt: 'iva', strict:false},
            {op: 'docTmpId', txt: 'documento tempotal'},
            {op: 'codigoProducto', txt: 'codigo producto'},
            {op: 'lote', txt: 'lote'},
            {op: 'fechaVencimiento', txt: 'fecha vencimiento'},
            {op: 'cantidadIngresada', txt: 'cantidad ingresada'},
            {op: 'valorUnitario', txt: 'valor unitario'},
            {op: 'totalCosto', txt: 'total costo'},
            {op: 'totalCostoPedido', txt: 'total costo pedido'},
            {op: 'cantidadSolicitada', txt: 'cantidad solicitada'},
        ];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let itemId = await this.e008Hlp.detalleDocumentoTemporalConValidacionCantidadIngresada(data.empresaId ,data.centroUtilidadId ,data.bodegaId, data.docTmpId, data.codigoProducto, data.lote, data.fechaVencimiento, data.cantidadIngresada, data.cantidadSolicitada, data.iva, data.valorUnitario, data.totalCosto, data.totalCostoPedido, data.usuarioSeparador, data.validar);
        res.send(this.Glb.r({payload: {itemId}}));
    }

    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarDocumentoTemporalClientes(req:Request, res:Response){
        let data:any = req.body;
        console.log('eliminarDocumentoTemporalClientes ::::::::::::::::', data);
        let validacion = this.Glb.validarCampos(data, [{op: 'numeroPedido', txt: 'numero pedido'}]);
        if(validacion) throw {msg: validacion};
        let docTmpId = await this.e008Hlp.eliminarDocumentoTemporalClientes(data.numeroPedido, data.usuarioId);
        res.send(this.Glb.r({payload:{docTmpId}}));
    }

    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de FARMACIAS
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarDocumentoTemporalFarmacias(req:Request, res:Response){
        let data:any = req.body;
        console.log('eliminarDocumentoTemporalFarmacias ::::::::::::::::', data);
        let validacion = this.Glb.validarCampos(data, [{op: 'numeroPedido', txt: 'numero pedido'}]);
        if(validacion) throw {msg: validacion};
        let docTmpId = await this.e008Hlp.eliminarDocumentoTemporalFarmacias(data.numeroPedido, data.usuarioId);
        res.send(this.Glb.r({payload:{docTmpId}}));
    }

    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
     async finalizarDocumentoTemporalClientes(req:Request, res:Response){
        let data:any = req.body;
        console.log('finalizarDocumentoTemporalClientes ::::::::::::::::', data);
        let validacion = this.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'centroUtilidadId', txt: 'centro utilidad'},{op: 'bodegaId', txt: 'bodega'},{op: 'numeroPedido', txt: 'numero pedido'}, {op: 'docTmpId', txt: 'documento temporal'}, {op: 'usuarioId', txt: 'usuario'}]);
        if(validacion) throw {msg: validacion};
        let docTmpId = await this.e008Hlp.finalizarDocumentoTemporalClientes(data);
        res.send(this.Glb.r({payload:{docTmpId}}));
    }

     /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
      async finalizarDocumentoTemporalFarmacias(req:Request, res:Response){
        let data:any = req.body;
        console.log('finalizarDocumentoTemporalClientes ::::::::::::::::', data);
        let validacion = this.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'centroUtilidadId', txt: 'centro utilidad'},{op: 'bodegaId', txt: 'bodega'},{op: 'numeroPedido', txt: 'numero pedido'}, {op: 'docTmpId', txt: 'documento temporal'}, {op: 'usuarioId', txt: 'usuario'}]);
        if(validacion) throw {msg: validacion};
        let docTmpId = await this.e008Hlp.finalizarDocumentoTemporalFarmacias(data);
        res.send(this.Glb.r({payload:{docTmpId}}));
    }

    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
     async obtenerJustificaciones(req:Request, res:Response){
        let data:any = req.query;
        console.log('obtenerJustificaciones ::::::::::::::::', data);
        let validacion = this.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'}]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.e008Qry.obtenerJustificaciones(data.empresaId);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion:  Generar Cabecera del Documento Temporal de CLIENTES
        * @returns {response {error: bool, payload: any[]}}
    */
     async justificacionPendientes(req:Request, res:Response){
        let data:any = req.body;
        console.log('justificacionPendientes -- ::::::::::::::::', data);
        let validacion = this.Glb.validarCampos(data, [
            {op: 'existencia', txt: 'existencia'},
            {op: 'docTmpId', txt: 'documento temporal', strict:false},
            {op: 'codigoProducto', txt: 'codigo producto'},
            {op: 'cantidadPendiente', txt: 'cantidad pendiente'},
            {op: 'usuarioId', txt: 'usuario'},
        ]);
        if(!data.justificacionSeparador && !data.justificacionAuditor) throw {msg: 'La justificación es necesaria'}
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.gestionarJustificacionesTemporalesPendientes(data.docTmpId, data.usuarioId, data.codigoProducto, data.justificacionSeparador, data.observacionSeparador, data.justificacionAuditor, data.observacionAuditor, data.cantidadPendiente, data.existencia);
        res.send(this.Glb.r({payload}));
    }


    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentosTemporalesFarmacias(req:Request, res:Response){
        let data:any = req.query;
        let validacion = this.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'},{op: 'centroUtilidadId', txt: 'centro utilidad'},{op: 'bodegaId', txt: 'bodega'},{op: 'terminoBusqueda', txt: 'termino busqueda', strict: false},{op: 'pagina', txt: 'pagina'}]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.consultarDocumentosTemporalesFarmacias(data.empresaId, data.centroUtilidadId, data.bodegaId, data.terminoBusqueda, 'finalizados', data.pagina);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentosTemporalesClientes(req:Request, res:Response){
        let data:any = req.query;
        let validacion = this.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'},{op: 'centroUtilidadId', txt: 'centro utilidad'},{op: 'bodegaId', txt: 'bodega'},{op: 'terminoBusqueda', txt: 'termino busqueda', strict: false},{op: 'pagina', txt: 'pagina'}]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.consultarDocumentosTemporalesClientes(data.empresaId, data.centroUtilidadId, data.bodegaId, data.terminoBusqueda, 'finalizados', data.pagina);
        res.send(this.Glb.r({payload}));
    }



    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async actualizarTipoDocumentoTemporalClientes(req:Request, res:Response){
        let data:any = req.body;
        let validacion = this.Glb.validarCampos(data, [{op: 'documentoTemporalId', txt: 'Documento temporal id'},{op: 'bodegasDocId', txt: 'doc bodega id'},{op: 'numeroPedido', txt: 'pedido'}, {op: 'usuarioSeparador', txt: 'usuario separador'} ,{op: 'usuarioId', txt: 'usuario'}]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.actualizarTipoDocumentoTemporalClientes(data.documentoTemporalId, data.bodegasDocId, data.numeroPedido, data.usuarioSeparador, data.usuarioId);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async actualizarTipoDocumentoTemporalFarmacias(req:Request, res:Response){
        let data:any = req.body;
        let validacion = this.Glb.validarCampos(data, [{op: 'documentoTemporalId', txt: 'Documento temporal id'},{op: 'bodegasDocId', txt: 'doc bodega id'},{op: 'numeroPedido', txt: 'pedido'},{op: 'usuarioId', txt: 'usuario'},{op: 'usuarioSeparador', txt: 'usuario separador'}]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.actualizarTipoDocumentoTemporalFarmacias(data.documentoTemporalId, data.bodegasDocId, data.numeroPedido, data.usuarioSeparador, data.usuarioId);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarProductosAuditados(req:Request, res:Response){
        let data:any = req.query;
        let validacion = this.Glb.validarCampos(data, [{op: 'documentoTemporalId', txt: 'Documento temporal id'},{op: 'usuarioSeparador', txt: 'usuario'}]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.dsbsCtl().dsbsHlp.dsbsQry.consultarProductosAuditados(data.documentoTemporalId, data.usuarioSeparador);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async auditoriaProductosClientes(req:Request, res:Response){
        let data:any = req.body;
        console.log('auditoriaProductosClientes ::::::>', data);
        let validacion = this.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'numeroPedido', txt: 'pedido'}, {op: 'filtro', txt: 'filtro', obj:true}, {op: 'terminoBusqueda', txt: 'terminoBusqueda', strict:false}]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.auditoriaProductosClientes(data.empresaId, data.numeroPedido, data.terminoBusqueda, data.filtro);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async auditoriaProductosFarmacias(req:Request, res:Response){
        let data:any = req.body;
        console.log('auditoriaProductosClientes ::::::>', data);
        let validacion = this.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'numeroPedido', txt: 'pedido'}, {op: 'filtro', txt: 'filtro', obj:true}, {op: 'terminoBusqueda', txt: 'terminoBusqueda', strict:false}]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.auditoriaProductosFarmacias(data.empresaId, data.numeroPedido, data.terminoBusqueda, data.filtro);
        res.send(this.Glb.r({payload}));
    }


    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async buscarItemsTemporal(req:Request, res:Response){
        let data:any = req.body;
        console.log('buscarItemsTemporal ::::::>', data);
        let validacion = this.Glb.validarCampos(data, [{op: 'docTempId', txt: 'documento temporal'}, {op: 'filtro', txt: 'filtro', obj:true}, {op: 'terminoBusqueda', txt: 'terminoBusqueda', strict:false}, {op: 'usuarioSeparador', txt: 'usuario'}]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.dsbsCtl().dsbsHlp.dsbsQry.consultarDetalleMovimientoBodegaTemporalPorTermino(data.docTempId, data.terminoBusqueda, data.filtro, data.usuarioSeparador);
        res.send(this.Glb.r({payload}));
    }


    /**
        * +Descripcion: Eliminar Producto Documento Temporal CLIENTES / FARMACIAS
        * @returns {response {error: bool, payload: any[]}}
    */
     async auditarProductoDocumentoTemporalClientes(req:Request, res:Response){
        let data:any = req.body;
        console.log('auditarProductoDocumentoTemporal ====================>', data);
        let validacion = this.Glb.validarCampos(data, [{op: 'docTmpId', txt: 'Documento temporal id'},{op: 'codigoProducto', txt: 'codigo producto'},{op: 'numeroPedido', txt: 'numero pedido'}, {op: 'auditado', txt: 'auditado', strict: false}, {op: 'usuarioSeparador', txt: 'usuario'}, {op: 'numero_caja', txt: 'numero_caja'}]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.auditarProductoDocumentoTemporalClientes(data.docTmpId, data.usuarioSeparador, data.codigoProducto, data.itemId, data.numeroPedido, data.auditado, data.justificacion, data.numero_caja);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Eliminar Producto Documento Temporal CLIENTES / FARMACIAS
        * @returns {response {error: bool, payload: any[]}}
    */
     async auditarProductoDocumentoTemporalFarmacias(req:Request, res:Response){
        let data:any = req.body;
        console.log('auditarProductoDocumentoTemporal ====================>', data);
        let validacion = this.Glb.validarCampos(data, [{op: 'docTmpId', txt: 'Documento temporal id'},{op: 'codigoProducto', txt: 'codigo producto'},{op: 'numeroPedido', txt: 'numero pedido'}, {op: 'auditado', txt: 'auditado', strict: false}, {op: 'usuarioSeparador', txt: 'usuario'}]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.auditarProductoDocumentoTemporalFarmacias(data.docTmpId, data.usuarioSeparador, data.codigoProducto, data.itemId, data.numeroPedido, data.auditado, data.justificacion);
        res.send(this.Glb.r({payload}));
    }

     /**
        * +Descripcion: Generar Documento Despacho Clientes
        * @returns {response {error: bool, payload: any[]}}
    */
      async generarDocumentoDespachoClientes(req:Request, res:Response){
        let data:any = req.body;
        console.log('auditarProductoDocumentoTemporal ====================>', data);
        let validacion = this.Glb.validarCampos(data, [
            {op: 'docTmpId', txt: 'Documento temporal id'},
            {op: 'numeroPedido', txt: 'numero pedido'},
            {op: 'usuarioId', txt: 'usuario'},
            {op: 'usuarioSeparador', txt: 'usuario separador'},
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'centro utilidad'},
            {op: 'bodegaId', txt: 'bodega'},
        ]);
        if(validacion) throw {msg: validacion};
        data.serverUrl = this.Glb.getReqReferer(req)
        let payload = await this.e008Hlp.generarDocumentoDespachoClientes(data.empresaId, data.centroUtilidadId, data.bodegaId, data.docTmpId, data.usuarioSeparador , data.usuarioId, data.numeroPedido, data.serverUrl);
        res.send(this.Glb.r({payload}));
    }


    /**
        * +Descripcion: Generar Documento Despacho Clientes
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarDocumentoDespachoFarmacias(req:Request, res:Response){
        let data:any = req.body;
        console.log('auditarProductoDocumentoTemporal ====================>', data);
        let validacion = this.Glb.validarCampos(data, [
            {op: 'docTmpId', txt: 'Documento temporal id'},
            {op: 'numeroPedido', txt: 'numero pedido'},
            {op: 'usuarioSeparador', txt: 'usuario separador'},
            {op: 'usuarioId', txt: 'usuario'},
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'centro utilidad'},
            {op: 'bodegaId', txt: 'bodega'},
        ]);
        if(validacion) throw {msg: validacion};
        data.serverUrl = this.Glb.getReqReferer(req)
        let payload = await this.e008Hlp.generarDocumentoDespachoFarmacias(data.empresaId, data.centroUtilidadId, data.bodegaId, data.docTmpId, data.usuarioSeparador, data.usuarioId, data.numeroPedido, data.serverUrl);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Generar Documento Despacho Clientes
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarDespachosAuditados(req:Request, res:Response){
        let data:any = req.query;
        // console.log('listarDespachosAuditados ====================>', data);
        let validacion = this.Glb.validarCampos(data, [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'registroUnico', txt: 'registro unico', strict: false},
            {op: 'fechaInicial', txt: 'fecha inicial'},
            {op: 'fechaFinal', txt: 'fecha final'},
            {op: 'pagina', txt: 'pagina'},
            {op: 'tipoBusqueda', txt: 'tipo busqueda', strict: false},
        ]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.listarDespachosAuditados(data.empresaId, data.fechaInicial, data.fechaFinal, data.tipoBusqueda == '0' ? data.filtroBusqueda : '', data.tipoBusqueda == '1' ? data.filtroBusqueda : '', data.registroUnico, data.pagina);
        res.send(this.Glb.r({payload}));
    }


    /**
        * +Descripcion: Generar Documento Despacho Clientes
        * @returns {response {error: bool, payload: any[]}}
    */
     async sincronizarDocumentoDespacho(req:Request, res:Response){
        let data:any = req.body;
        console.log('sincronizarDocumentoDespacho ====================>', data);
        let validacion = this.Glb.validarCampos(data, [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'centro utilidad'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'prefijo', txt: 'prefijo'},
            {op: 'numero', txt: 'numero'},
            {op: 'tipoPedido', txt: 'tipo pedido'},
            {op: 'numeroPedido', txt: 'numeroPedido'},
        ]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.sincronizarDocumentoDespacho(data);
        res.send(this.Glb.r({payload}));
    }

    /**
        * +Descripcion: Generar Documento Despacho Clientes
        * @returns {response {error: bool, payload: any[]}}
    */
    async crearTemporalDocumentoDespacho(req:Request, res:Response){
        let data:any = req.body;
        console.log('crearTemporalDocumentoDespacho ====================>', data);
        let validacion = this.Glb.validarCampos(data, [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'centro utilidad'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'tipoIdTercero', txt: 'tipo id tercero'},
            {op: 'terceroId', txt: 'tercero'},
            {op: 'prefijo', txt: 'prefijo'},
            {op: 'numero', txt: 'numero'},
            {op: 'numeroPedido', txt: 'numeroPedido'},
        ]);
        if(validacion) throw {msg: validacion};
        let payload = await this.e008Hlp.crearTemporalDocumentoDespacho(data);
        res.send(this.Glb.r({payload}));
    }

       
    /**
        * +Descripcion: Detalle del documento auditado
        * @returns {response {error: bool, payload: any[]}}
    */
    async detalleDocumentoAuditado(req:Request, res:Response){
        let data:any = req.query;
        let payload = await this.e008Qry.detalleDocumentoAuditado(data);
        res.send(this.Glb.r({payload}));
    }
   
    /**
        * +Descripcion: Valida que la caja este abierta.
        * @returns {response {error: bool, payload: any[]}}
    */
    async validarCajaProducto(req:Request, res:Response){
        let data:any = req.query;
        let validacion = this.Glb.validarCampos(data, [
            {op: 'documento_temporal_id', txt: 'documento_temporal_id'},
            {op: 'numero_caja', txt: 'numero_caja'},
            {op: 'numero_pedido', txt: 'numero_pedido'},
            {op: 'nombre_cliente', txt: 'nombre_cliente'},
            {op: 'direccion_cliente', txt: 'direccion_cliente'},
            {op: 'tipo', txt: 'tipo'},
            {op: 'tipo_pedido', txt: 'tipo_pedido'},

        ]);
        if(validacion) throw {msg: validacion};

        let payload = await this.e008Hlp.validarCajaProducto(data);
        res.send(this.Glb.r({payload}));
    }
   
    /**
        * +Descripcion: Valida que la caja este abierta.
        * @returns {response {error: bool, payload: any[]}}
    */
    async actualizarCajaDeTemporales(req:Request, res:Response){
        let data:any = req.body;
        let validacion = this.Glb.validarCampos(data, [
            {op: 'temporales', txt: 'documento_temporal_id', array: true},
            {op: 'numero_caja', txt: 'numero_caja'},
            {op: 'tipo', txt: 'numero_pedido'},

        ]);
        if(validacion) throw {msg: validacion};

        let payload = await this.e008Qry.actualizarCajaDeTemporales(data);
        res.send(this.Glb.r({payload}));
    }

}
