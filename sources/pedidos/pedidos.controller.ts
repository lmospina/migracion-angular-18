import {Request, Response, NextFunction} from 'express';
import PedidosHelper from './pedidos.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class PedidosController {
    psHlp: PedidosHelper;
    Error: Error;
    Glb: Global;

    constructor () {
        this.psHlp = new PedidosHelper();
        this.Error = new Error();
        this.Glb = new Global();
    }

    /**
        * +Descripcion: Consulta los logs de un pedido
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarLogs(req:Request, res:Response){
        let data:any = req.query;
        console.log('reportePlanillaDespachoPedido ==========>', data);
        this.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'},{op: 'numeroPedido', txt: 'numero pedido'},{op: 'tipoPedido', txt: 'tipo pedido'}]);
        let response = await this.psHlp.consultarLogs(data);
        res.send(this.Glb.r(response));
    }

    /**
        * +Descripcion: Consulta la disponibilidad de un producto
        * @returns {response {error: bool, payload: any[]}}
    */
    async consultarDisponibilidadProducto(req:Request, res:Response){
        let data:any = req.query;
        console.log('consultarDisponibilidadProducto ==========>', data);
        this.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'},{op: 'centroUtilidadId', txt: 'centro utilidad'},{op: 'bodegaId', txt: 'bodega'}, {op: 'identificador', txt: 'identificador'}, {op: 'numeroPedido', txt: 'pedido'}, {op: 'codigoProducto', txt: 'codigo producto'}]);
        let payload = await this.psHlp.consultarDisponibilidadProducto(data);
        res.send(this.Glb.r({payload}));
    }


    async obtenerDisponibilidadLotesProducto(req:Request, res:Response){
        let data:any = req.query;
        console.log('consultarDisponibilidadProducto ==========>', data);
        this.Glb.validacionCampos(data, [{op: 'empresaId', txt: 'empresa'},{op: 'centroUtilidadId', txt: 'centro utilidad'},{op: 'bodegaId', txt: 'bodega'}, {op: 'codigoProducto', txt: 'codigo producto'}]);
        let payload = await this.psHlp.psQry.consultarExistenciasProducto(data.empresaId, data.centroUtilidadId, data.bodegaId, data.codigoProducto, data);
        res.send(this.Glb.r({payload}));
    }

    




    //------------------------------------------------------------------------------------------------
    //Productos
    //------------------------------------------------------------------------------------------------


    async buscar_productos(req:Request, res:Response){
        let response = await this.psHlp.psQry.buscar_productos(req.query);
        res.send(this.Glb.r({ error: false, payload: response }));
    }
}
