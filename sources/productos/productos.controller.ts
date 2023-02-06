import {Request, Response, NextFunction} from 'express';
import ProductosHelper from './productos.helpers';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

export default class ProductosController {
    pHelper: ProductosHelper;
    Error: Error;
    Global: Global;

    constructor () {
        this.pHelper = new ProductosHelper();
        this.Error = new Error();
        this.Global = new Global();
    }

    async validarUnidadMedidaProducto(codigo_producto: string, cantidad: number){
        let  clientes = this.pHelper.validarUnidadMedidaProducto(codigo_producto, cantidad);
        return clientes;
    }
}
