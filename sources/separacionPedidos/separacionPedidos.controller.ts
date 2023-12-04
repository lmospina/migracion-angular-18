import {Request, Response, NextFunction} from 'express';
import SeparacionPedidosHelper from './separacionPedidos.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import PedidosClienteController from './../pedidosCliente/pedidosCliente.controller';
import PedidosFarmaciasController from './../pedidosFarmacias/pedidosFarmacias.controller';

export default class SeparacionPedidosController {
    spHelper: SeparacionPedidosHelper;
    Err: any;
    Glb: any;
    pcController: PedidosClienteController;
    pfController: PedidosFarmaciasController;

    constructor () {
        this.spHelper = new SeparacionPedidosHelper();
        this.Err = new Error();
        this.Glb = new Global();
        this.pcController = new PedidosClienteController();
        this.pfController = new PedidosFarmaciasController();
    }



    /**
        * +Descripcion: Lista los indicadores de los pedidos segun los filtros
        * @returns {response {error: bool, payload: any[]}}
    */
     async listaPedidosClientesOperarioBodega(req:Request, res:Response){
        await this.pcController.listaPedidosClientesOperarioBodega(req, res);
    }
}
