import {Request, Response, NextFunction} from 'express';
import E008Helper from './E008.helpers';
import Error from '../../../global_helpers/error/error.helpers';
import Global from '../../../global_helpers/global.helpers';

export default class E008Controller {
    e008Hlp: E008Helper;
    Err: Error;
    Glb: Global;

    constructor () {
        this.Glb = new Global();
        this.e008Hlp = new E008Helper();
        this.Err = new Error();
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
}
