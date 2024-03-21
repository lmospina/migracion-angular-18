import {Request, Response, NextFunction} from 'express';
import Global from '../../../global_helpers/global.helpers';
import I008Helper from './I008.helpers';
import Error from '../../../global_helpers/error/error.helpers';

export default class I008Controller {

    Glb: Global
    i008Helper: I008Helper
    Error: Error;

    constructor () {
        this.i008Helper = new I008Helper();
        this.Error = new Error();
        this.Glb = new Global();
    }

    async listarTraslados(req:Request, res:Response){
        let data: any = req.query
        let campos = [
            {op: 'recepcion_id', txt: 'Recepcion ID'},
            {op: 'numero_orden', txt: 'Numero Orden de Compra'},
        ]
        let validacion = this.Glb.validarCampos(data, campos)
        if(validacion) throw {msg: validacion}
        // let response = await this.OrdenesComprasQuery.listarProductosRecepcionMercancia(data)
        // res.send(this.Glb.r({ error: false, payload: response }));
    }
        
    // async listarProductosRecepcionMercancia(req:Request, res:Response){
    //     let data: any = req.query
    //     let campos = [
    //         {op: 'recepcion_id', txt: 'Recepcion ID'},
    //         {op: 'numero_orden', txt: 'Numero Orden de Compra'},
    //     ]
    //     let validacion = this.Global.validarCampos(data, campos)
    //     if(validacion) throw {msg: validacion}
    //     let response = await this.OrdenesComprasQuery.listarProductosRecepcionMercancia(data)
    //     res.send(this.Global.r({ error: false, payload: response }));
    // }
    
    // async modificarProductosRecepcionMercancia(req:Request, res:Response){
    //     let data: any = req.body
    //     let campos = [
    //         {op: 'recepcion_mercancia', txt: 'Recepcion ID'},
    //         {op: 'producto_mercancia', txt: 'Producto'},
    //     ]
    //     let validacion = this.Global.validarCampos(data, campos)
    //     if(validacion) throw {msg: validacion}
    //     let response = await this.OrdenesComprasHelper.modificarProductosRecepcionMercancia(data)
    //     res.send(this.Global.r({ error: false, payload: response }));
    // }

}