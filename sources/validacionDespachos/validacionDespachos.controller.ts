import {Request, Response} from 'express';
import validacionDespachosHelper from './validacionDespachos.helpers';
import validacionDespachosQuery from './validacionDespachos.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class validacionDespachosController {
    vdHlp: validacionDespachosHelper;
    vdQry: validacionDespachosQuery;
    Error: Error;
    Global: Global;

    constructor () {
        this.Error = new Error();
        this.Global = new Global();
        this.vdHlp = new validacionDespachosHelper();
        this.vdQry = new validacionDespachosQuery();
    }

    /**
        * +Descripcion: Lista los productos para modulo de auditoria x descripcion, molecula o codigo
        * @returns {response {error: bool, payload: any[]}}
    */
    async listarTransportadoras(req:Request, res:Response){        
        let response = await this.vdQry.listarTransportadoras(req.query);
        res.send(this.Global.r({ error: false, payload: response }));
    }
}
