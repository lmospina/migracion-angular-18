import {Request, Response, NextFunction} from 'express';
import E008Helper from './E008.helpers';
import Error from '../../../global_helpers/error/error.helpers';
import Global from '../../../global_helpers/global.helpers';

export default class E008Controller {
    E8Helper: E008Helper;
    Err: Error;
    Glb: Global;

    constructor () {
        this.Glb = new Global();
        this.E8Helper = new E008Helper();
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
        let payload = await this.E8Helper.imprimirDocumentoDespacho(data.empresaId, data.prefijo, data.numero, data.usuarioId, serverUrl);
        res.send(this.Glb.r({error: false, payload}));
    }
}
