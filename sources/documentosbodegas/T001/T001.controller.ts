import {Request, Response, NextFunction} from 'express';
import Global from '../../../global_helpers/global.helpers';
import T001Helper from './T001.helpers';
import T001Query from './T001.query';
import Error from '../../../global_helpers/error/error.helpers';


export default class I011Controller {

    Glb: Global
    T001Helper: T001Helper
    T001Query: T001Query
    Error: Error;

    constructor () {
        this.T001Helper = new T001Helper();
        this.T001Query = new T001Query();
        this.Error = new Error();
        this.Glb = new Global();
    }


    async obtenerCentrosUtilidadEmpresa(req:Request, res:Response){
        let data: any = req.query
        let response = await this.T001Helper.obtenerCentrosUtilidadEmpresa(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async obtenerBodegasEmpresaCentroUtilidad(req:Request, res:Response){
        let data: any = req.query
        let response = await this.T001Helper.obtenerBodegasEmpresaCentroUtilidad(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarProductos(req:Request, res:Response){
        let data: any = req.query
        let response = await this.T001Query.listarProductos(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async listarProductosTemporal(req:Request, res:Response){
        let data: any = req.query
        let campos = [
            {op: 'docTempId', txt: 'Documento temporal id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.T001Query.listarProductosTemporal(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async isExistenciaEnBodegaDestino(req:Request, res:Response){
        let data: any = req.query
        let campos = [
            {op: 'codProducto', txt: 'Codigo producto'},
            {op: 'centro', txt: 'Centro utilidad seleccionado'},
            {op: 'bodega', txt: 'Bodega seleccionada'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.T001Helper.isExistenciaEnBodegaDestino(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async newDocTemporal(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'observacion', txt: 'Observacion'},
            {op: 'centroSeleccionado', txt: 'Centro utilidad seleccionado'},
            {op: 'bodegaSeleccionada', txt: 'Bodega seleccionada'},
            {op: 'bodegasDocId', txt: 'Bodega Doc Id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.T001Helper.newDocTemporal(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async addItemDocTemporal(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'docTmpId', txt: 'Documento temporal id'},
            {op: 'producto', txt: 'Producto Seleccionado'},
            {op: 'bodegasDocId', txt: 'Bodega Doc Id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.T001Helper.addItemDocTemporal(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async actualizarProductoTemporal(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'producto', txt: 'Producto Seleccionado'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.T001Helper.actualizarProductoTemporal(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async eliminarProductoTemporal(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'itemId', txt: 'Item id del producto'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.T001Helper.eliminarProductoTemporal(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async eliminarDocumentoTemporal(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'docTempId', txt: 'Documento Temporal Id'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.T001Helper.eliminarDocumentoTemporal(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }

    async crearDocumento(req:Request, res:Response){
        let data: any = req.body
        let campos = [
            {op: 'docTempId', txt: 'Documento Temporal Id'},
            {op: 'prefijoDoc', txt: 'Prefijo documento'},
            {op: 'centroSeleccionado', txt: 'Centro utilidad seleccionado'},
            {op: 'bodegaSeleccionada', txt: 'Bodega seleccionada'}
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        let response = await this.T001Helper.crearDocumento(data)
        res.send(this.Glb.r({ error: false, payload: response }));
    }


    // async listarDevoluciones(req:Request, res:Response){
    //     let data: any = req.query
    //     let campos = [
    //         {op: 'bodega', txt: 'Bodega'},
    //         {op: 'empresa', txt: 'Empresa'},
    //     ]
    //     let validacion = this.Glb.validarCampos(data, campos)
    //     if(validacion) throw {msg: validacion}
    //     let response = await this.I011Query.listarDevoluciones(data)
    //     res.send(this.Glb.r({ error: false, payload: response }));
    // }

    // async eliminarGetDocTemporal(req:Request, res:Response){
    //     let data: any = req.body
    //     let campos = [
    //         {op: 'doc_tmp_id', txt: 'Documento temporal Id'},
    //     ]
    //     let validacion = this.Glb.validarCampos(data, campos)
    //     if(validacion) throw {msg: validacion}
    //     let response = await this.I011Helper.eliminarGetDocTemporal(data)
    //     res.send(this.Glb.r({ error: false, payload: response }));
    // }
    // }

}