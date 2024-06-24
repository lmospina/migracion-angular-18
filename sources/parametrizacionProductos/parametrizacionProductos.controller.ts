import {Request, Response, NextFunction} from 'express';
import ParametrizacionProductosHelper from './parametrizacionProductos.helpers';
import Global from '../../global_helpers/global.helpers';
import Error from '../../global_helpers/error/error.helpers';
import ParametrizacionProductosQuery from '../parametrizacionProductos/parametrizacionProductos.query';

export default class ParametrizacionProductosController {

    ParametrizacionProductosHelper: ParametrizacionProductosHelper;
    Error: any;
    Global: any;

        /**
        * +Descripcion: permite listar las empresas
        * @returns {response {error: bool, payload: any[]}}
    */

    constructor () {
        this.ParametrizacionProductosHelper = new ParametrizacionProductosHelper();
        this.Error = new Error();
        this.Global = new Global();
    }
    async listarContratos(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarContratos ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            //{op: 'tipoBusqueda', txt: 'tipo busqueda'},
            {op: 'bodegaId', txt: 'bodega'},
        ];
        let validacion = this.Global.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.ParametrizacionProductosHelper.listarContratos(data.empresaId, data.bodegaId, data.terminoBusqueda, data.tipoBusqueda, data);
        res.send(this.Global.r({response}));
    }
}
