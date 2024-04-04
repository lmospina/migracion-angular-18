import {Request, Response, NextFunction} from 'express';
import Global from '../../../global_helpers/global.helpers';
import I011Helper from './I011.helpers';
import I011Query from './I011.query';
import Error from '../../../global_helpers/error/error.helpers';

export default class I011Controller {

    Glb: Global
    I011Helper: I011Helper
    I011Query: I011Query
    Error: Error;

    constructor () {
        this.I011Helper = new I011Helper();
        this.I011Query = new I011Query();
        this.Error = new Error();
        this.Glb = new Global();
    }

    async listarBodegas(req:Request, res:Response){
        let data: any = req.query
        let response = await this.I011Query.listarBodegas(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarEmpresas(req:Request, res:Response){
        let response = await this.I011Query.listarEmpresas()
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarNovedades(req:Request, res:Response){
        let response = await this.I011Query.listarNovedades()
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarDevoluciones(req:Request, res:Response){
        let data: any = req.query
        let campos = [
            {op: 'bodega', txt: 'Bodega'},
            {op: 'empresa', txt: 'Empresa'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.I011Query.listarDevoluciones(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async consultarDetalleDevolucion(req:Request, res:Response){
        let data: any = req.query
        let campos = [
            {op: 'numero_doc', txt: 'Numero Documento'},
            {op: 'prefijo', txt: 'Prefijo'},
            {op: 'empresa_id', txt: 'Empresa Id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.I011Query.consultarDetalleDevolucion(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async consultarProductosValidados(req:Request, res:Response){
        let data: any = req.query
        let campos = [
            {op: 'numero_doc', txt: 'Numero Documento'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.I011Query.consultarProductosValidados(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async eliminarGetDocTemporal(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'doc_tmp_id', txt: 'Documento temporal Id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.I011Helper.eliminarGetDocTemporal(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async newDocTemporal(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'observacion', txt: 'Observacion'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.I011Helper.newDocTemporal(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async agregarItem(req:Request, res:Response){
        let data: any = req.body
        let response = await this.I011Helper.agregarItem(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async eliminarItem(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'item_id', txt: 'Item id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.I011Helper.eliminarItem(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async crearDocumento(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'doc_tmp_id', txt: 'Documento Temporal Id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.I011Helper.crearDocumento(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

}