import {Request, Response} from 'express';
// import validacionDespachosHelper from './validacionDespachos.helpers';
// import validacionDespachosQuery from './validacionDespachos.query';
import notasProveedoresHelper from './notasProveedores.helpers'
import notasProveedoresQuery from './notasProveedores.query'
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class notasProveedoresController {

    nProvHlpr: notasProveedoresHelper
    nProvQry: notasProveedoresQuery
    Error: Error;
    Glb: Global;

    constructor () {
        this.Error = new Error();
        this.Glb = new Global();
        this.nProvHlpr = new notasProveedoresHelper();
        this.nProvQry = new notasProveedoresQuery();
    }

    async listarNotasProveedor(req: Request, res: Response){
        let data: any = req.query;
        // let campos = [
        //     {op: 'recepcion_parcial_id', txt: 'recepcion parcial'},
        // ]
        // let validacion = this.Glb.validarCampos(data, campos);
        // if(validacion) throw {msg: validacion};
        let response = await this.nProvQry.listarNotasProveedor(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

    async crearNotaTemporal(req: Request, res: Response){
        let data: any = req.body;
        // let campos = [
        //     {op: 'recepcion_parcial_id', txt: 'recepcion parcial'},
        // ]
        // let validacion = this.Glb.validarCampos(data, campos);
        // if(validacion) throw {msg: validacion};
        let response = await this.nProvHlpr.crearNotaTemporal(data);
        res.send(this.Glb.r({error: false, payload:response}));
    }

}