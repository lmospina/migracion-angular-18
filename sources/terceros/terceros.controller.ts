import {Request, Response, NextFunction} from 'express';
import TercerosHelper from './terceros.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class TercerosController {
    TercerosHelper: TercerosHelper;
    Error: Error;
    Global: Global;

    constructor () {
        this.TercerosHelper = new TercerosHelper();
        this.Error = new Error();
        this.Global = new Global();
    }

    async listaClientes(data:any){
        let campos = [{op: 'empresaId', txt: 'empresa'},];
        let validacion = this.Global.validarCampos(data, campos);
        if(validacion) throw {error: true, msg: validacion};
        let  clientes = this.TercerosHelper.listaClientes(data.empresaId, data.terminoBusqueda);
        return clientes;
    }

    async listaVendedores(){
        let  clientes = this.TercerosHelper.listarVendedores();
        return clientes;
    }

    async listarLaboratorios(){
        let  clientes = this.TercerosHelper.listarLaboratorios();
        return clientes;
    }
}
