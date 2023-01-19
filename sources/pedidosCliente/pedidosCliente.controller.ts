import {Request, Response, NextFunction} from 'express';
import PedidosClienteHelper from './pedidosCliente.helpers';
import TercerosController from '../terceros/terceros.controller';
import PedidosClienteQuery from './pedidosCliente.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';

export default class PedidosClienteController {
    PedidosClienteHelper: PedidosClienteHelper;
    PedidosClienteQuery: PedidosClienteQuery;
    tercerosController : TercerosController;
    Error: Error;
    Global: Global;

    constructor () {
        this.PedidosClienteHelper = new PedidosClienteHelper();
        this.PedidosClienteQuery = new PedidosClienteQuery();
        this.Error = new Error();
        this.Global = new Global();
        this.tercerosController = new TercerosController();
    }

    async listarCotizaciones(req:Request, res:Response){
        let data:any = req.query;
        console.log('listarCotizaciones ==========>', data);
        let campos = [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'fechaInicial', txt: 'fecha inicial'},
            {op: 'fechaFinal', txt: 'fecha final'},
            {op: 'tipoBusqueda', txt: 'tipo busqueda'},
            {op: 'bodegaId', txt: 'bodega'},
        ];
        let validacion = this.Global.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};

        let response = await this.PedidosClienteHelper.listarCotizaciones(data.empresaId, data.bodegaId, data.fechaInicial, data.fechaFinal, data.terminoBusqueda, data.tipoBusqueda, 1);
        res.send(this.Global.r(response));
    }


    async listarClientes(req:Request, res:Response){
        console.log('req.query', req.query);
        let response = await this.tercerosController.listaClientes(req.query);
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }


    async listarVendedores(req:Request, res:Response){
        let response = await this.tercerosController.listaVendedores();
        if(response.error) throw response;
        else res.send(this.Global.r(response));
    }

}
