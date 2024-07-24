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