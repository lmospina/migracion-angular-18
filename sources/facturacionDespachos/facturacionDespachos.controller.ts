import {Request, Response, NextFunction} from 'express';
import FacturacionDespachosHlp from './facturacionDespachos.helpers';

export default class FacturacionDespachosController {
    fncsHlp: FacturacionDespachosHlp;

    constructor () {
        this.fncsHlp = new FacturacionDespachosHlp();
    }

    async listarTiposTerceros(req:Request, res:Response){
        await this.fncsHlp.pscsCtr().pscsHlp.tcrsCtl().listarTiposTerceros(req, res);
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarClientes(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarClientes :::::::::::', data);
        let validacion = this.fncsHlp.fndsQry.Glb.validarCampos(data, [{op: 'tipo', txt: 'tipo'}, {op: 'empresaId', txt: 'empresa'}, {op: 'terminoBusqueda', txt: 'termino busquda'}, {op: 'pagina', txt: 'pagina'}]);
        if(validacion) throw { msg: validacion };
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
        let validacion = this.fncsHlp.fndsQry.Glb.validarCampos(data, [{op: 'empresaId', txt: 'empresa'}, {op: 'pedidoClienteId', txt: 'pedido', strict: false}, {op: 'pedidoMultipleFarmacia', txt: 'Pedido Multiple Farmacia', strict: false}, {op: 'estadoProcesoPedido', txt: 'Estado Proceso', strict: false}]);
        if(validacion) throw { msg: validacion };
        let payload = await this.fncsHlp.listarPedidosClientes(data);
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
        let validacion = this.fncsHlp.fndsQry.Glb.validarCampos(data, [
            {op: 'empresaId', txt: 'empresa id'},
            {op: 'empresa', txt: 'empresa'},
            {op: 'tipoPago', txt: 'tipo pago'},
            {op: 'tipoIdTercero', txt: 'tipo tercero'},
            {op: 'terceroId', txt: 'identificacion'},
            {op: 'documentoId', txt: 'documento'},
            {op: 'pedido', txt: 'pedido', obj: true},
            {op: 'facturacionCosmitet', txt: 'facturación cosmitet', strict: false},
            {op: 'documentos', txt: 'documentos', obj: true}

        ]);
        if(validacion) throw { msg: validacion };
        data.clientIp = ((req.ip || req.connection.remoteAddress) || '').replace('::ffff:', '');
        console.log('data.clientIp', data.clientIp);
        let payload = await this.fncsHlp.generarFacturaIndividual(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }

    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarFacturaAgrupada(req:Request, res:Response){
        let data:any = req.body;
        console.log('listarClientes :::::::::::', data);
        let validacion = this.fncsHlp.fndsQry.Glb.validarCampos(data, [
            {op: 'empresaId', txt: 'empresa id'},
            {op: 'empresa', txt: 'empresa'},
            {op: 'tipoPago', txt: 'tipo pago'},
            {op: 'tipoIdTercero', txt: 'tipo tercero'},
            {op: 'terceroId', txt: 'identificacion'},
            {op: 'facturacionCosmitet', txt: 'facturación cosmitet', strict: false},
            {op: 'documentos', txt: 'documentos', obj: true}

        ]);
        if(validacion) throw { msg: validacion };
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
        let validacion = this.fncsHlp.fndsQry.Glb.validarCampos(data, [{op: 'tipoDocumento', txt: 'tipo documento'},{op: 'empresaId', txt: 'empresa origen'},{op: 'centroUtilidadId', txt: 'centro utilidad origen'},{op: 'bodegaId', txt: 'bodega origen'},]);
        if(validacion) throw { msg: validacion };
        let payload = await this.fncsHlp.pscsCtr().pscsHlp.e008Ctl().e008Hlp.dsbsCtl().dsbsHlp.dsbsQry.consultarDocumentosPorTipo(data.empresaId, data.centroUtilidadId, data.bodegaId, data.tipoDocumento);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }


    /**
        * +Descripcion: Obtiene la lista de terceros de acuerdo al criterio de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
     async procesarDespachos(req:Request, res:Response){
        let data:any = req.body;
        console.log('procesarDespachos :::::::::::', data);
        let validacion = this.fncsHlp.fndsQry.Glb.validarCampos(data, [
            {op: 'empresaId', txt: 'empresa id'},
            {op: 'empresa', txt: 'empresa'},
            {op: 'tipoPago', txt: 'tipo pago'},
            {op: 'tipoIdTercero', txt: 'tipo tercero'},
            {op: 'terceroId', txt: 'identificacion'},
            {op: 'facturacionCosmitet', txt: 'facturación cosmitet', strict: false},
            {op: 'fechaInicial', txt: 'fecha inicio'},
            {op: 'fechaFinal', txt: 'fechaFinal'},
        ]);
        if(validacion) throw { msg: validacion };
        data.clientIp = ((req.ip || req.connection.remoteAddress) || '').replace('::ffff:', '');
        console.log('data.clientIp', data.clientIp);
        let payload = await this.fncsHlp.procesarDespachos(data);
        res.send(this.fncsHlp.fndsQry.Glb.r({payload}));
    }








}
