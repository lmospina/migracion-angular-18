import {Request, Response} from 'express';
import RotulosHelper from './rotulos.helpers';

export default class RotulosController {
    rsHlp: RotulosHelper;

    constructor () {
        this.rsHlp = new RotulosHelper();
    }


    /**
        * +Descripcion: permite listar los clientes de acuerdo a un termino de busqueda
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarClientes(req:Request, res:Response){
        await this.rsHlp.tcrsCtl().listaClientes(req, res);
    }


    /**
        * +Descripcion: permite listar los documentos de un ususario
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentosUsuario(req:Request, res:Response){
        await this.rsHlp.dsbsCtl()._consultarDocumentosUsuario(req, res);
    }


    /**
        * +Descripcion:
        * @returns {response {error: bool, payload: any[]}}
    */
     async verificarDocumentos(req:Request, res:Response){
        let data:any = req.body;
        console.log('verificarDocumentos ::::::::::::::::::::', data.tipoDespacho ? true : false, data);
        let campos:any[] = [{op: 'prefijo', txt: 'prefijo'},{op: 'documentos', txt: 'documentos', obj: true}];
        if(data.tipoDespacho) campos = [...campos, {op: 'empresa', txt: 'empresa'},{op: 'centroUtilidad', txt: 'centro utilidad'},{op: 'bodega', txt: 'bodega'}]
        else campos = [...campos, {op: 'empresaId', txt: 'empresa'},{op: 'centroUtilidadId', txt: 'centro utilidad'},{op: 'bodegaId', txt: 'bodega'},{op: 'tipoIdTercero', txt: 'tipo tercero'},{op: 'terceroId', txt: 'tercero'}]
        campos.push({op: 'tipoDespacho', txt: 'tipo despacho', strict: false});
        let validacion = this.rsHlp.rsQry.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let payload = await this.rsHlp.rsQry.verificarDocumentos(data.empresaId, data.tipoDespacho ? data.empresa : data.empresaId, data.tipoDespacho ? data.centroUtilidad : data.centroUtilidadId, data.tipoDespacho ? data.bodega : data.bodegaId, data.tipoIdTercero, data.terceroId, data.tipoDespacho, data.prefijo, data.documentos);
        res.send(this.rsHlp.rsQry.Glb.r({payload}));

    }

    /**
        * +Descripcion:
        * @returns {response {error: bool, payload: any[]}}
    */
     async generarRotuloCaja(req:Request, res:Response){
        let data:any = req.body;
        console.log('generarRotuloCaja ::::::::::::::::::::', data.tipoDespacho ? true : false, data);
        let campos:any[] = [{op: 'empresaOrigen', txt: 'empresa origen', obj: true},{op: 'docs', txt: 'docs', obj: true}];
        if(data.tipoDespacho) campos = [...campos, {op: 'empresa', txt: 'empresa'},{op: 'centroUtilidad', txt: 'centro utilidad'},{op: 'bodega', txt: 'bodega'}]
        else campos = [...campos, {op: 'empresaId', txt: 'empresa'},{op: 'centroUtilidadId', txt: 'centro utilidad'},{op: 'bodegaId', txt: 'bodega'},{op: 'tipoIdTercero', txt: 'tipo tercero'},{op: 'terceroId', txt: 'tercero'}]
        campos.push({op: 'tipoDespacho', txt: 'tipo despacho', strict: false});
        let validacion = this.rsHlp.rsQry.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let serverUrl = this.rsHlp.rsQry.Glb.getReqReferer(req);
        let payload = await this.rsHlp.generarRotulo(data.empresaOrigen, data.tipoDespacho ? data.empresa : data.empresaId, data.tipoDespacho ? data.bodega : data.bodegaId, data.tipoIdTercero, data.terceroId, data.tipoDespacho, data.docs, 1, data.numero, data.embalaje, data.temperatura, data.nombreUsuario, data.observacion, serverUrl);
        res.send(this.rsHlp.rsQry.Glb.r(payload));

    }





}
