import {Request, Response, NextFunction} from 'express';
import AsignacionPedidosHelper from './asignacionPedidos.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import PedidosClienteController from './../pedidosCliente/pedidosCliente.controller';
import PedidosFarmaciasController from './../pedidosFarmacias/pedidosFarmacias.controller';
import TercerosController from './../terceros/terceros.controller';

export default class AsignacionPedidosController {
    apHelper: AsignacionPedidosHelper;
    Err: Error;
    Glb: Global;
    pcController: PedidosClienteController;
    pdController: PedidosFarmaciasController;
    terController: TercerosController;

    constructor () {
        this.apHelper = new AsignacionPedidosHelper();
        this.pcController = new PedidosClienteController();
        this.pdController = new PedidosFarmaciasController();
        this.terController = new TercerosController();
        this.Err = new Error();
        this.Glb = new Global();
    }


    /**
        * +Descripcion: Consulta los tipos de urgencia
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarTiposUrgencia(req:Request, res:Response){
        this.pdController.consultarTiposUrgencia(req, res);
    }

    /**
        * +Descripcion: Obtiene el listado de pedidos clientes
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarPedidosClientes(req:Request, res:Response){
        this.pcController.listarPedidosClientes(req, res);
    }


    /**
        * +Descripcion: Obtiene el listado de operarios bodegas
        * @returns {response {error: bool, payload: any[]}}
    */
     async listarOperariosBodega(req:Request, res:Response){
        this.terController.listarOperariosBodega(req, res);
    }



    /**
        * +Descripcion: asignar el reponsable a pedidos clientes
        * @returns {response {error: bool, payload: any[]}}
    */
     async asignarResponsable(req:Request, res:Response){
        let data:any = req.body;
        console.log('data ::::::::::::::::::::::::::', data);
        let validacion = this.Glb.validarCampos(data, [
            {op: 'empresaId', txt: 'empresa'},
            {op: 'responsableId', txt: 'operador'},
            {op: 'estadoPedido', txt: 'operador'},
            {op: 'pedidos', txt: 'pedidos', obj: true},
            {op: 'usuarioId', txt: 'usuario'},
        ]);
        if(validacion) throw {msg: validacion};
        let response = await this.apHelper.__asignarResponsables(data.responsableId, data.estadoPedido, data.pedidos, data.usuarioId);
        console.log('response ::::::::::::::::::::::::::', response);
        res.send(this.Glb.r(response));
    }
}
