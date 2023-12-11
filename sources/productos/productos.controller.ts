import {Request, Response, NextFunction} from 'express';
import ProductosHelper from './productos.helpers';
import ProductosQuery from './productos.query';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class ProductosController {
    pHelper: ProductosHelper;
    pQuery: ProductosQuery
    Error: Error;
    Global: Global;

    constructor () {
        this.pHelper = new ProductosHelper();
        this.pQuery = new ProductosQuery()
        this.Error = new Error();
        this.Global = new Global();
    }

    async validarUnidadMedidaProducto(codigo_producto: string, cantidad: number){
        let  clientes = this.pHelper.validarUnidadMedidaProducto(codigo_producto, cantidad);
        return clientes;
    }

    async consultarLogsLotes(req:Request, res:Response){        
        let response = await this.pQuery.consultarLogsLotes(req.query);
        res.send(this.Global.r({ error: false, payload: response }));
    }
    
}
