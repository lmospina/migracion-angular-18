import {Request, Response, NextFunction} from 'express';
import SeparacionPedidosHelper from './separacionPedidos.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class SeparacionPedidosController {
    spHelper: SeparacionPedidosHelper;
    Err: any;
    Glb: any;

    constructor () {
        this.spHelper = new SeparacionPedidosHelper();
        this.Err = new Error();
        this.Glb = new Global();
    }



    /**
        * +Descripcion: Lista los indicadores de los pedidos segun los filtros
        * @returns {response {error: bool, payload: any[]}}
    */
     async listaPedidosClientesOperarioBodega(req:Request, res:Response){
        await this.spHelper.pcController.listaPedidosClientesOperarioBodega(req, res);
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentoTemporalClientes(req:Request, res:Response){
        await this.spHelper.e008Controller.consultarDocumentoTemporalClientes(req, res);
    }



}
