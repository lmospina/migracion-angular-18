import {Request, Response, NextFunction} from 'express';
import PedidosHelper from './pedidos.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class PedidosController {
    pHelper: PedidosHelper;
    Error: Error;
    Glb: Global;

    constructor () {
        this.pHelper = new PedidosHelper();
        this.Error = new Error();
        this.Glb = new Global();
    }

    /**
        * +Descripcion: Generar Reporte Planilla Despacho Farmacia
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarLogs(req:Request, res:Response){
        let data:any = req.query;
        console.log('reportePlanillaDespachoPedido ==========>', data);
        let campos = [{op: 'empresaId', txt: 'empresa'},{op: 'numeroPedido', txt: 'numero pedido'}, ,{op: 'tipoPedido', txt: 'tipo pedido'}];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        let response = await this.pHelper.consultarLogs(data);
        res.send(this.Glb.r(response));
    }
}
