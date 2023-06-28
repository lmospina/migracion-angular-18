import {Request, Response, NextFunction} from 'express';
import ParametrizacionProductosHelper from './parametrizacionProductos.helpers';
import Global from '../../global_helpers/global.helpers';
import Error from '../../global_helpers/error/error.helpers';
import ParametrizacionProductosQuery from '../parametrizacionProductos/parametrizacionProductos.query';

export default class ParametrizacionProductosController {
    ParametrizacionProductosHelper: ParametrizacionProductosHelper;
    ParametrizacionProductosQuery: ParametrizacionProductosQuery;
    Error: any;
    Global: any;

    constructor () {
        this.ParametrizacionProductosHelper = new ParametrizacionProductosHelper();
        this.Error = new Error();
        this.Global = new Global();
    }
    async listarContratos(req:Request, res:Response){
        console.log("source listarcontrato ////////////");
        let data:any = req.query;
        
        let campos = [
            {op: 'terminoBusqueda', txt: 'termino busqueda'},
            {op: 'tipoBusqueda', txt: 'tipo busqueda'},
            {op: 'bodegaId', txt: 'bodega'},
            {op: 'empresaId', txt: 'empresa'},
            {op: 'centroUtilidadId', txt: 'utilidad'},
            {op: 'usuarioId', txt: 'usuario id'},
        ];
        console.log('listarContratos************ ==========> data', data);
        console.log('listarContratos************ ==========> campos', campos);
        let validacion = this.Global.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.ParametrizacionProductosHelper.listarContratos(data.empresaId, data.bodegaId, data.terminoBusqueda, data.tipoBusqueda);
        res.send(this.Global.r(response));
    }
}