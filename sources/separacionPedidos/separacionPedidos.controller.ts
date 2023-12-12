import {Request, Response, NextFunction} from 'express';
import SeparacionPedidosHelper from './separacionPedidos.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class SeparacionPedidosController {
    snpsHlp: SeparacionPedidosHelper;
    Err: any;
    Glb: any;

    constructor () {
        this.snpsHlp = new SeparacionPedidosHelper();
        this.Err = new Error();
        this.Glb = new Global();
    }

    /**
        * +Descripcion: Lista los indicadores de los pedidos segun los filtros
        * @returns {response {error: bool, payload: any[]}}
    */
     async listaPedidosClientesOperarioBodega(req:Request, res:Response){
        await this.snpsHlp.pscsCtl().listaPedidosClientesOperarioBodega(req, res);
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDocumentoTemporalClientes(req:Request, res:Response){
        await this.snpsHlp.pscsCtl().pscsHlp.e008Ctl().consultarDocumentoTemporalClientes(req, res);
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async consultarDisponibilidadProducto(req:Request, res:Response){
        await this.snpsHlp.pscsCtl().pscsHlp.psCtl().consultarDisponibilidadProducto(req, res);
    }

    /**
        * +Descripcion: Obtiene toda información del tempotal clientes incluido el detalle
        * @returns {response {error: bool, payload: any[]}}
    */
     async eliminarProductoDocumentoTemporal(req:Request, res:Response){
        await this.snpsHlp.pscsCtl().pscsHlp.e008Ctl().eliminarProductoDocumentoTemporal(req, res);
    }



}
