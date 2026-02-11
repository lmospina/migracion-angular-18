import {Request, Response, NextFunction} from 'express';
import FacturacionDespachosHlp from './facturacionDespachos.helpers';
import { z } from 'zod';

export default class FacturacionDespachosController {
    fncsHlp: FacturacionDespachosHlp;

    constructor () {
        this.fncsHlp = new FacturacionDespachosHlp();
    }

    async listarTiposTerceros(req:Request, res:Response){
        await this.fncsHlp.pscsCtr().pscsHlp.tcrsCtl().listarTiposTerceros(req, res);
    }

    async listarClientesGeneral(req:Request, res:Response){
        await this.fncsHlp.pscsCtr().pscsHlp.tcrsCtl().listaClientes(req, res);
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarFacturasTemporales(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarFacturasTemporales :::::::::::', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'pagina', txt: 'pagina'}]);
        let payload = await this.fncsHlp.fndsQry.listarFacturasTemporales(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarDocumentosPorFacturar(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarDocumentosPorFacturar :::::::::::', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'tipoTerceroId', txt: 'tipo tercero'}, {op: 'terceroId', txt: 'tercero'}]);
        let payload = await this.fncsHlp.fndsQry.listarDocumentosPorFacturar(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDetalleTemporalFacturaConsumo(req:Request, res:Response){
        let data:any = req.query;
        console.log('consultarDetalleTemporalFacturaConsumo :::::::::::', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'tipoIdTercero', txt: 'tipo tercero'}, {op: 'terceroId', txt: 'tercero'}]);
        let payload = await this.fncsHlp.consultarDetalleTemporalFacturaConsumo(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async obtenerDetallePorFacturar(req:Request, res:Response){
        let data:any = req.query;
        console.log('obtenerDetallePorFacturar :::::::::::', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaDocumento', txt: 'empresa documento'}, {op: 'prefijo', txt: 'prefijo'}, {op: 'numero', txt: 'numero'}]);
        let payload = await this.fncsHlp.obtenerDetallePorFacturar(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarProductoTemporalFacturaConsumo(req:Request, res:Response){
        let data:any = req.body;
        console.log('eliminarProductoTemporalFacturaConsumo :::::::::::', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'idFacturaXConsumo', txt: 'id factura consumo'}, {op: 'id', txt: 'id temp'}, {op: 'codigoProducto', txt: 'codigo'}, {op: 'fechaVen', txt: 'fecha vencimiento'}, {op: 'lote', txt: 'lote'}]);
        let payload = await this.fncsHlp.eliminarProductoTemporalFacturaConsumo(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarTotalTemporalFacturaConsumo(req:Request, res:Response){
        let data:any = req.body;
        console.log('eliminarProductoTemporalFacturaConsumo :::::::::::', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'idFacturaXConsumo', txt: 'id factura consumo'}]);
        let payload = await this.fncsHlp.eliminarTotalTemporalFacturaConsumo(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }




    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarTemporalFacturaConsumo(req:Request, res:Response){
        let data:any = req.body;
        console.log('generarTemporalFacturaConsumo :::::::::::', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'tipoIdTercero', txt: 'tipo tercero'},
            {op: 'terceroId', txt: 'identificacion'},
            {op: 'documentoId', txt: 'documento'},
            {op: 'tipoPago', txt: 'tipo pago'},
            {op: 'estado', txt: 'estado'},
            {op: 'observaciones', txt: 'observaciones'},
            {op: 'fechaCorte', txt: 'fechaCorte'}
        ]);
        data.clientIp = ((req.ip || req.connection.remoteAddress) || '').replace('::ffff:', '');
        let payload = await this.fncsHlp.generarTemporalFacturaConsumo(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarFacturaXConsumo(req:Request, res:Response){
        let data:any = req.body;
        console.log('generarFacturaXConsumo :::::::::::', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'tipoIdTercero', txt: 'tipo tercero'}, {op: 'terceroId', txt: 'identificacion'}, {op: 'idFacturaXConsumo', txt: 'temporal consumo'},]);
        data.clientIp = ((req.ip || req.connection.remoteAddress) || '').replace('::ffff:', '');
        let payload = await this.fncsHlp.generarFacturaXConsumo(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }


    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async guardarFirma(req:Request, res:Response){
        console.log('generarFacturaXConsumo :::::::::::', req.body);
        this.fncsHlp.fndsQry.Glb.validacionCampos(req.body, [{op: 'empresaId', txt: 'empresa'}, {op: 'firma', txt: 'firma'}, {op: 'facturas', txt: 'facturas', array: true},]);
        let payload = await this.fncsHlp.guardarFirma(req.body);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }W







    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarClientes(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarClientes :::::::::::', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'tipo', txt: 'tipo'}, {op: 'empresaId', txt: 'empresa'}, {op: 'terminoBusqueda', txt: 'termino busquda'}, {op: 'pagina', txt: 'pagina'}]);
        let payload = await this.fncsHlp.fndsQry.listarClientes(data.empresaId, data.terminoBusqueda, {tipo: data.tipo, tipoTercero: data.tipoTercero}, data.pagina);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarPedidosClientes(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarClientes :::::::::::', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'pedidoClienteId', txt: 'pedido', strict: false}, {op: 'pedidoMultipleFarmacia', txt: 'Pedido Multiple Farmacia', strict: false}, {op: 'estadoProcesoPedido', txt: 'Estado Proceso', strict: false}]);
        let payload = await this.fncsHlp.listarPedidosClientes(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarProductosConsumo(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarProductosConsumo :::::::::::', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'grupoId', txt: 'grupo', strict: false}]);
        let payload = await this.fncsHlp.fndsQry.listarProductosConsumo(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }



    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async imprimirDocumentoDespacho(req:Request, res:Response){
        await this.fncsHlp.pscsCtr().pscsHlp.e008Ctl().imprimirDocumentoDespacho(req, res);
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarPdfPedido(req:Request, res:Response){
        await this.fncsHlp.pscsCtr().generarPdfPedido(req, res);
    }


    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarFacturaIndividual(req:Request, res:Response){
        let data:any = req.body;
        console.log('listarClientes :::::::::::', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, this.camposFacturacionIndividual());
        data.clientIp = ((req.ip || req.connection.remoteAddress) || '').replace('::ffff:', '');
        console.log('data.clientIp', data.clientIp);
        let payload = await this.fncsHlp.generarFacturaIndividual(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    camposFacturacionIndividual(){
        return [
            {op: 'empresaId', txt: 'empresa id'},
            {op: 'empresa', txt: 'empresa'},
            {op: 'tipoPago', txt: 'tipo pago'},
            {op: 'tipoIdTercero', txt: 'tipo tercero'},
            {op: 'terceroId', txt: 'identificacion'},
            {op: 'documentoId', txt: 'documento'},
            {op: 'pedido', txt: 'pedido', obj: true},
            {op: 'facturacionCosmitet', txt: 'facturación cosmitet', strict: false},
            {op: 'documentos', txt: 'documentos', obj: true}

        ];
    }

    async generarFacturacionGrupalPlano(req:Request, res:Response){
        let data:any = req.body;
        console.log('listarClientes :::::::::::', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [
            ...this.camposFacturacionIndividual(),
            {op: 'grupos', txt: 'grupos', array: true},
            {op: 'grupalId', txt: 'grupal Id'}
        ]);
        data.clientIp = ((req.ip || req.connection.remoteAddress) || '').replace('::ffff:', '');
        console.log('data.clientIp', data.clientIp);
        data.req = req;
        let payload = await this.fncsHlp.generarFacturacionGrupalPlano(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarFacturaAgrupada(req:Request, res:Response){
        let data:any = req.body;
        console.log('listarClientes :::::::::::', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [
            {op: 'empresaId', txt: 'empresa id'},
            {op: 'empresa', txt: 'empresa'},
            {op: 'tipoPago', txt: 'tipo pago'},
            {op: 'tipoIdTercero', txt: 'tipo tercero'},
            {op: 'terceroId', txt: 'identificacion'},
            {op: 'facturacionCosmitet', txt: 'facturación cosmitet', strict: false},
            {op: 'documentos', txt: 'documentos', obj: true}

        ]);
        data.clientIp = ((req.ip || req.connection.remoteAddress) || '').replace('::ffff:', '');
        console.log('data.clientIp', data.clientIp);
        let payload = await this.fncsHlp.generarFacturaAgrupada(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }


    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentosPorTipo(req:Request, res:Response){
        let data:any = req.query;
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'tipoDocumento', txt: 'tipo documento'},{op: 'empresaId', txt: 'empresa origen'},{op: 'centroUtilidadId', txt: 'centro utilidad origen'},{op: 'bodegaId', txt: 'bodega origen'},]);
        let payload = await this.fncsHlp.pscsCtr().pscsHlp.e008Ctl().e008Hlp.dsbsCtl().dsbsHlp.dsbsQry.consultarDocumentosPorTipo(data.empresaId, data.centroUtilidadId, data.bodegaId, data.tipoDocumento);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarFacturasGeneradas(req:Request, res:Response){
        let data:any = req.query;
        console.log('data --------------------::::::::::::::::::=>', data);
        if(!data.terceroId && !data.pedidoClienteId && !data.facturaFiscal && !data.nombreTercero) throw {msg: 'Debe diligenciar un criterio de busqueda'}
        this.fncsHlp.fndsQry.Glb.validarEsquema(z.object({
            empresaId: z.string(),
            pagina: z.coerce.number()
        }), data);
        // this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa origen'}, {op: 'pagina', txt: 'pagina'},]);
        //quitar
        let payload = await this.fncsHlp.fndsQry.listarFacturasGeneradas({...data, infoAdicional: true});
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }


    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async procesosFacturacion(req:Request, res:Response){
        let data:any = req.query;
        console.log('procesosFacturacion ::::::::::::::::::=>', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa origen'}, {op: 'pagina', txt: 'pagina'},]);
        let payload = await this.fncsHlp.fndsQry.procesosFacturacion(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }


    /**
         * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
         * @returns {response {error: bool, payload: any[]}}
     */
    async listarFacturasConsumoBarranquillaTemporales(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarFacturasConsumoBarranquillaTemporales ::::::::::::::::::=>', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa origen'}, {op: 'tipo', txt: 'tipo'}, {op: 'terminoBusqueda', txt: 'termino busqueda', strict: false},]);
        let payload = await this.fncsHlp.fndsQry.listarFacturasConsumoBarranquillaTemporales(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }



    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async inahilitarDespachoFactura(req:Request, res:Response){
        let data:any = req.body;
        console.log('data ::::::::::::::::::=>', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa origen'}, {op: 'opcion', txt: 'opcion', strict: false}, {op: 'facturaFiscal', txt: 'factura fiscal'}, {op: 'prefijo', txt: 'prefijo'},]);
        let payload = await this.fncsHlp.inahilitarDespachoFactura(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarTemporalFacturaConsumoBarranquilla(req:Request, res:Response){
        let data:any = req.body;
        console.log('eliminarTemporalFacturaConsumoBarranquilla ::::::::::::::::::=>', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa origen'}, {op: 'grupoId', txt: 'grupo', strict: false}]);
        let payload = await this.fncsHlp.fndsQry.eliminarTemporalFacturaConsumoBarranquilla(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async mofidicarProductosTemporalFactFarmacias(req:Request, res:Response){
        let data:any = req.body;
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa origen'}, {op: 'grupoId', txt: 'grupo'}, {op: 'codigoProducto', txt: 'codigo producto'}, {op: 'valor', txt: 'valor', numerico: true}]);
        let payload = await this.fncsHlp.fndsQry.mofidicarProductoTemporalFactFarmacias(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    async eliminararProductoTemporalFactFarmacias(req:Request, res:Response){
        let data:any = req.body;
        console.log('eliminararProductoTemporalFactFarmacias ::::::::::::::::::=>', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa origen'}, {op: 'grupoId', txt: 'grupo'}, {op: 'productoConsumoId', txt: 'identificador producto'}]);
        let payload = await this.fncsHlp.fndsQry.eliminararProductoTemporalFactFarmacias(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }
    

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async imprimirCsv(req:Request, res:Response){
        let data:any = req.query;
        console.log('imprimirCsv ::::::::::::::::::=>', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa origen'}, {op: 'grupoId', txt: 'grupo', strict: false}]);
        let payload = await this.fncsHlp.imprimirCsv(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }



    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarFacturasAgrupadasEnProceso(req:Request, res:Response){
        let data:any = req.body;
        console.log('generarFacturasAgrupadasEnProceso ::::::::::::::::::=>', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa origen'},{op: 'empresa', txt: 'empresa'}, {op: 'idProceso', txt: 'proceso', strict: false}]);
        data.clientIp = ((req.ip || req.connection.remoteAddress) || '').replace('::ffff:', '');
        let payload = await this.fncsHlp.generarFacturasAgrupadasEnProceso(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }


    /**
        * +Descripcion: Permite subir un plano para facturar mendicamentos dispensados general
        * @returns {response {error: bool, payload: any[]}}
    */
     async subirArchivo(req:Request, res:Response){
        let data:any = req.body;
        console.log('subirArchivo ::::::::::::::::::=>', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa origen'}, {op: 'productos', txt: 'productos'}, {op: 'nombreCorte', txt: 'nombre corte'}, {op: 'observacion', txt: 'observacion'}, {op: 'terceroId', txt: 'tercero'}, {op: 'tipoIdTercero', txt: 'tipoIdTercero'}]);
        data.clientIp = ((req.ip || req.connection.remoteAddress) || '').replace('::ffff:', '');
        let payload = await this.fncsHlp.subirArchivo(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }


    /**
        * +Descripcion: Permite subir un plano para facturar mendicamentos dispensados por paciente
        * @returns {response {error: bool, payload: any[]}}
    */
     async subirArchivoGrupal(req:Request, res:Response){
        let data:any = req.body;
        // console.log('subirArchivoGrupal ::::::::::::::::::=>', data);
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa origen'}, {op: 'productos', txt: 'productos'}, {op: 'nombreCorte', txt: 'nombre corte'}, {op: 'observacion', txt: 'observacion'}, {op: 'terceroId', txt: 'tercero'}, {op: 'tipoIdTercero', txt: 'tipoIdTercero'}]);
        data.clientIp = ((req.ip || req.connection.remoteAddress) || '').replace('::ffff:', '');
        let payload = await this.fncsHlp.subirArchivoGrupal(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }




    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async procesarDespachos(req:Request, res:Response){
        let data:any = req.body;
        console.log('procesarDespachos :::::::::::', data);
        let validacion = this.fncsHlp.fndsQry.Glb.validacionCampos(data, [
            {op: 'empresaId', txt: 'empresa id'},
            {op: 'empresa', txt: 'empresa'},
            {op: 'tipoPago', txt: 'tipo pago'},
            {op: 'tipoIdTercero', txt: 'tipo tercero'},
            {op: 'terceroId', txt: 'identificacion'},
            {op: 'facturacionCosmitet', txt: 'facturación cosmitet', strict: false},
            {op: 'fechaInicial', txt: 'fecha inicio'},
            {op: 'fechaFinal', txt: 'fechaFinal'},
        ]);
        data.clientIp = ((req.ip || req.connection.remoteAddress) || '').replace('::ffff:', '');
        console.log('data.clientIp', data.clientIp);
        let payload = await this.fncsHlp.procesarDespachos(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }



    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async obtenerPedidosClientes(req:Request, res:Response){
        this.fncsHlp.fndsQry.Glb.validacionCampos(req.query, [{op: 'empresaId', txt: 'empresa'}, {op: 'facturaFiscal', txt: 'factura fiscal'}, {op: 'prefijo', txt: 'prefijo'}]);
        let payload = await this.fncsHlp.fndsQry.obtenerPedidosClientes(req.query);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
    async generarReporteFacturaGenerada(req:Request, res:Response){
        let data:any = req.query;
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'facturaFiscal', txt: 'factura fiscal'}, {op: 'prefijo', txt: 'prefijo'}]);
        data.serverUrl = this.fncsHlp.fndsQry.Glb.getReqReferer(req);
        data.imprimir = (data.imprimir === 'true');
        data.consultarDian = (data.consultarDian === 'true');
        console.log('data :::::::::::::::', data);
        let payload = await this.fncsHlp.generarReporteFacturaGenerada(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarReporteFacturaGeneradaDian(req:Request, res:Response){
        let data = req.query;
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'facturaFiscal', txt: 'factura fiscal'}, {op: 'prefijo', txt: 'prefijo'}]);
        data.serverUrl = this.fncsHlp.fndsQry.Glb.getReqReferer(req);
        let payload = await this.fncsHlp.generarReporteFacturaGeneradaDian(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }


    // /**
    //     * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
    //     * @returns {response {error: bool, payload: any[]}}
    // */
    // async generarSincronizacionDianIndividual(req:Request, res:Response){
    //     let data = req.body;
    //     this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'facturaFiscal', txt: 'factura fiscal'}, {op: 'prefijo', txt: 'prefijo'}, {op: 'tipoIdTercero', txt: 'tipo tercero'}, {op: 'terceroId', txt: 'tercero'}]);
    //     data.serverUrl = this.fncsHlp.fndsQry.Glb.getReqReferer(req);
    //     let payload = await this.fncsHlp.generarSincronizacionDianIndividual(data);
    //     res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    // }


    async generarSincronizacionDian(req:Request, res:Response){
        let data = req.body;
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'facturas', txt: 'facturas', array: true}]);
        data.serverUrl = this.fncsHlp.fndsQry.Glb.getReqReferer(req);
        let payload = await this.fncsHlp.generarSincronizacionDian(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    async generarSincronizacionDianGrupoConsumo(req:Request, res:Response){
        let data = req.body;
        this.fncsHlp.fndsQry.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'grupalId', txt: 'grupal id'}]);
        data.serverUrl = this.fncsHlp.fndsQry.Glb.getReqReferer(req);
        data.req = req;
        let payload = await this.fncsHlp.generarSincronizacionDianGrupoConsumo(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    









}
