import {Request, Response, NextFunction} from 'express';
import PlanillasDespachoHelper from './planillasDespacho.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

/**
    * +Descripcion: genera el pdf de la planilla de despacho de un pedido
    * @returns {response {error: bool, payload: any[]}}
*/
export default class PlanillasDespachoController {
    pdHelper: PlanillasDespachoHelper;
    Error: Error;
    Glb: Global;

    constructor () {
        this.pdHelper = new PlanillasDespachoHelper();
        this.Error = new Error();
        this.Glb = new Global();
    }

    /**
        * +Descripcion: Generar Reporte Planilla Despacho Farmacia
        * @returns {response {error: bool, payload: any[]}}
    */
     async reportePlanillaDespachoPedido(req:Request, res:Response){
        let data:any = req.query;
        console.log('reportePlanillaDespachoPedido ==========>', data);
        let campos = [{op: 'empresaId', txt: 'empresa'},{op: 'prefijo', txt: 'prefijo'},{op: 'numero', txt: 'numero'},];
        let validacion = this.Glb.validarCampos(data, campos);
        if(validacion) throw {msg: validacion};
        data.serverUrl = this.Glb.getReqReferer(req);
        let response = await this.pdHelper.reportePlanillaDespachoPedido(data);
        res.send(this.Glb.r(response));
    }
}
